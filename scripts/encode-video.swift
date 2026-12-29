// Reads every frame of a video and writes, for scripts/encode-video.sh:
//   <out>.mp4          H.264, no audio, index in front ("fast start")
//   <out>-poster.jpg   the first frame
//   <frames>           every frame as a JPEG at full quality, for the WebM
// Usage: encode-video <in> <out> <width> <frames>, prints the frame rate
//
// Colours: the frames stay in the video's own YCbCr (BT.709, limited range)
// all the way into the MP4. For the JPEGs only the matrix is applied and the
// numbers are then called sRGB: that is how browsers show BT.709 video, so
// poster and video match. A real conversion to sRGB would darken them.
import AVFoundation
import ImageIO
import VideoToolbox

let arguments = CommandLine.arguments
let (input, out, frames) = (arguments[1], arguments[2], arguments[4])
let width = Int(arguments[3])!
let format = kCVPixelFormatType_420YpCbCr8BiPlanarVideoRange

let asset = AVURLAsset(url: URL(fileURLWithPath: input))
let track = try await asset.loadTracks(withMediaType: .video)[0]
let size = try await track.load(.naturalSize)
let height = Int((size.height * Double(width) / size.width).rounded())
let rate = Int32(try await track.load(.nominalFrameRate).rounded())

let reader = try AVAssetReader(asset: asset)
let source = AVAssetReaderTrackOutput(
  track: track, outputSettings: [kCVPixelBufferPixelFormatTypeKey as String: format])
reader.add(source)
reader.startReading()

let mp4 = URL(fileURLWithPath: out + ".mp4")
try? FileManager.default.removeItem(at: mp4)
let writer = try AVAssetWriter(outputURL: mp4, fileType: .mp4)
writer.shouldOptimizeForNetworkUse = true
let encoder = AVAssetWriterInput(
  mediaType: .video,
  outputSettings: [
    AVVideoCodecKey: AVVideoCodecType.h264,
    AVVideoWidthKey: width,
    AVVideoHeightKey: height,
    AVVideoColorPropertiesKey: [
      AVVideoColorPrimariesKey: AVVideoColorPrimaries_ITU_R_709_2,
      AVVideoTransferFunctionKey: AVVideoTransferFunction_ITU_R_709_2,
      AVVideoYCbCrMatrixKey: AVVideoYCbCrMatrix_ITU_R_709_2,
    ],
    AVVideoCompressionPropertiesKey: [
      // One quality throughout: with a bit rate the first frames, which fade in
      // over the poster, came out worst.
      AVVideoQualityKey: 0.7,
      AVVideoProfileLevelKey: AVVideoProfileLevelH264HighAutoLevel,
      AVVideoH264EntropyModeKey: AVVideoH264EntropyModeCABAC,
      AVVideoMaxKeyFrameIntervalKey: 1000,
      AVVideoExpectedSourceFrameRateKey: rate,
    ],
  ])
encoder.expectsMediaDataInRealTime = false
let adaptor = AVAssetWriterInputPixelBufferAdaptor(
  assetWriterInput: encoder,
  sourcePixelBufferAttributes: [
    kCVPixelBufferPixelFormatTypeKey as String: format,
    kCVPixelBufferWidthKey as String: width,
    kCVPixelBufferHeightKey as String: height,
  ])
writer.add(encoder)
writer.startWriting()
writer.startSession(atSourceTime: .zero)

var scaler: VTPixelTransferSession?
VTPixelTransferSessionCreate(allocator: nil, pixelTransferSessionOut: &scaler)
VTSessionSetProperty(
  scaler!, key: kVTPixelTransferPropertyKey_DownsamplingMode,
  value: kVTDownsamplingMode_Average)

func jpeg(_ image: CGImage, quality: Double) -> Data {
  let data = NSMutableData()
  let file = CGImageDestinationCreateWithData(data, "public.jpeg" as CFString, 1, nil)!
  let options = [kCGImageDestinationLossyCompressionQuality: quality] as CFDictionary
  CGImageDestinationAddImage(file, image, options)
  CGImageDestinationFinalize(file)
  return data as Data
}

FileManager.default.createFile(atPath: frames, contents: nil)
let sequence = FileHandle(forWritingAtPath: frames)!
var count: Int64 = 0
while let sample = source.copyNextSampleBuffer() {
  guard let decoded = CMSampleBufferGetImageBuffer(sample) else { continue }
  var scaled: CVPixelBuffer?
  CVPixelBufferPoolCreatePixelBuffer(nil, adaptor.pixelBufferPool!, &scaled)
  VTPixelTransferSessionTransferImage(scaler!, from: decoded, to: scaled!)

  // One frame after the other at the source's rate: the originals' own times
  // wobble by 8 ms around it.
  while !encoder.isReadyForMoreMediaData { usleep(1000) }
  adaptor.append(scaled!, withPresentationTime: CMTime(value: count, timescale: rate))

  var matrixed: CGImage?
  VTCreateCGImageFromCVPixelBuffer(scaled!, options: nil, imageOut: &matrixed)
  let image = matrixed!.copy(colorSpace: CGColorSpace(name: CGColorSpace.sRGB)!)!
  if count == 0 {
    try jpeg(image, quality: 0.8).write(to: URL(fileURLWithPath: out + "-poster.jpg"))
  }
  try sequence.write(contentsOf: jpeg(image, quality: 1))
  count += 1
}
encoder.markAsFinished()
writer.endSession(atSourceTime: CMTime(value: count, timescale: rate))
await writer.finishWriting()
guard reader.status == .completed, writer.status == .completed else {
  fatalError("\(reader.error as Any) \(writer.error as Any)")
}
print(rate)
