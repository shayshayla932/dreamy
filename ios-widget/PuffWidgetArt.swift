import CoreImage
import CoreText
import ImageIO
import UIKit

/// Draws a whole widget as one picture. The crayon look (docs/design/crayon-style.md) needs masks,
/// tilted paper and text that shrinks to fit. Sizes are in points.
/// android/.../PuffWidgetArt.java is the same drawing for Android; change both together.
final class PuffWidgetArt {
    private static let ink = hex(0x17141C), ink2 = hex(0x5E5966), yellow = hex(0xFFD23F), blue = hex(0x2F55E8), rule = hex(0xE9E5EC)
    private static let paper: [String: UInt32] = [
        "flower": 0xFFC1D6, "door": 0xFFD94F, "heart": 0xFFB3A8, "moon": 0xC3AEF5,
        "orange": 0xFFC08A, "path": 0xBFE3A8, "rainbow": 0xA6D2FF, "sea": 0xA6D2FF,
    ]

    enum Shape { case small, wide, large }

    static func shape(_ size: CGSize) -> Shape {
        if size.width >= size.height * 1.45 { return .wide }
        return size.width >= 250 && size.height >= 230 ? .large : .small
    }

    private let ctx: CGContext
    private let w: CGFloat, h: CGFloat, scale: CGFloat
    private let s: PuffWidgetState

    private init(_ ctx: CGContext, _ size: CGSize, _ scale: CGFloat, _ s: PuffWidgetState) {
        self.ctx = ctx
        w = size.width
        h = size.height
        self.scale = scale
        self.s = s
    }

    static func checkin(_ size: CGSize, scale: CGFloat, _ s: PuffWidgetState) -> UIImage {
        paint(size, scale) { PuffWidgetArt($0, size, scale, s).drawCheckin() }
    }

    static func line(_ size: CGSize, scale: CGFloat, _ s: PuffWidgetState) -> UIImage {
        paint(size, scale) { PuffWidgetArt($0, size, scale, s).drawLine() }
    }

    private static func paint(_ size: CGSize, _ scale: CGFloat, _ draw: (CGContext) -> Void) -> UIImage {
        let format = UIGraphicsImageRendererFormat()
        format.scale = scale
        format.opaque = true
        format.preferredRange = .standard
        return autoreleasepool { UIGraphicsImageRenderer(size: size, format: format).image { draw($0.cgContext) } }
    }

    // MARK: check-in

    private func drawCheckin() {
        let shape = Self.shape(CGSize(width: w, height: h)), night = s.scene == "night"
        drawScene(shape, night)
        let ink = night ? UIColor.white : Self.ink
        let soft = night ? Self.hex(0xE6E0FA) : s.scene == "evening" || s.count > 0 || s.done ? Self.ink : Self.ink2
        switch shape {
        case .wide:
            let pad: CGFloat = 16, low = h < 140, stripH: CGFloat = low ? 36 : 46
            let room = h - pad * 2 - stripH - 8
            let puff = min(h * 1.02, w * 0.44)
            let column = w - puff * 0.86 - pad
            let used = words(s.headline, .head, ink, pad, pad - 1, column, low ? room + 4 : room - 20, min(31, h * 0.2), 18, 0.94)
            if !low { words(s.note, .hand, soft, pad, pad + used + 3, column - (s.wide ? 18 : 0), 22, 17.5, 13, 1.05) }
            drawPuff(w - puff * 0.98, h - puff * 0.93, puff)
            drawStrip(pad, h - pad - stripH + 2, min(w - puff * 0.8 - pad, 244), stripH, labels: false)
        case .large:
            let pad: CGFloat = 20, stripH: CGFloat = 66
            let used = words(s.headline, .head, ink, pad, pad - 4, w * 0.74, h * 0.3, min(48, w * 0.14), 26, 0.94)
            if h >= 300 { words(s.note, .hand, soft, pad, pad + used + 4, w * 0.66, 26, 21, 15, 1.05) }
            let puff = min(w * 0.6, h * 0.56)
            drawPuff(w - puff * 1.06, h - stripH - pad - puff * 0.8, puff)
            drawStrip(pad - 2, h - pad - stripH + 4, w - pad * 2 + 4, stripH, labels: true)
        case .small:
            let pad: CGFloat = 14, low = h < 140
            let puff = min(w * 0.7, h * (low ? 0.6 : 0.7))
            let used = words(s.headline, .head, ink, pad, pad - 2, w - pad * 2, h * 0.36, min(27, w * 0.15), 15, 0.94)
            if h > 190 { words(s.note, .hand, soft, pad, pad + used + 3, w - pad * 2, 38, 17, 13, 1.05) }
            drawPuff(w - puff * 0.98, h - puff * 0.93, puff)
            if low { drawTag(pad - 2, h - pad - 38, 38, 40, -3) } else { drawTag(pad - 2, h - pad - 48, 46, 48, -3) }
        }
    }

    private func drawScene(_ shape: Shape, _ night: Bool) {
        let size = shape == .wide ? "wide" : "sq"
        let all = CGRect(x: 0, y: 0, width: w, height: h)
        fill(all, night ? Self.hex(0x2A2360) : s.scene == "evening" ? Self.hex(0xF4EDFF) : .white)
        let scene = "wd_\(s.scene)_\(size)"
        if s.done {
            cover(scene, all)
            return
        }
        cover("wl_\(night ? "night" : "day")_\(size)", all, tint: night ? Self.hex(0xC9BEF5) : Self.ink, alpha: night ? 0.75 : 0.59)
        if s.count > 0 {
            ctx.beginTransparencyLayer(auxiliaryInfo: nil)
            // color grows from the ground up, so the words stay on clean paper as long as possible
            drawStrokes(CGRect(x: -w * 0.06, y: -h * 0.02, width: w * 1.08, height: h * 1.1), s.count, fromGround: true)
            cover(scene, all, mode: .sourceIn)
            ctx.endTransparencyLayer()
        }
    }

    /// Streak on a yellow paper tag, for the small size.
    private func drawTag(_ x: CGFloat, _ y: CGFloat, _ tw: CGFloat, _ th: CGFloat, _ tilt: CGFloat) {
        turned(tilt, x + tw / 2, y + th / 2) {
            sheet(CGRect(x: x, y: y, width: tw, height: th), Self.yellow)
            streakIn(x, y, tw, th)
        }
    }

    private func streakIn(_ x: CGFloat, _ y: CGFloat, _ tw: CGFloat, _ th: CGFloat) {
        let cx = x + tw / 2
        if s.streak == 0 {
            asset("st_crayons", 28)?.draw(in: CGRect(x: cx - 13, y: y + 5, width: 26, height: 26))
            centered(s.word("start"), .text, Self.ink, cx, y + th - 7, 10.5, tw - 6)
            return
        }
        centered(String(s.streak), .head, Self.ink, cx, y + th * 0.6, th * 0.56, tw - 8)
        centered(s.word(s.streak == 1 ? "day1" : "days"), .text, Self.ink, cx, y + th - 7, 11, tw - 6)
    }

    /// A strip of paper with the streak and the last seven days, stickers where there was practice.
    private func drawStrip(_ x: CGFloat, _ y: CGFloat, _ sw: CGFloat, _ sh: CGFloat, labels: Bool) {
        turned(-0.7, x + sw / 2, y + sh / 2) {
            sheet(CGRect(x: x, y: y, width: sw, height: sh), .white)
            let tag: CGFloat = labels ? 58 : 42, gap: CGFloat = labels ? 8 : 5
            fill(CGRect(x: x, y: y, width: tag, height: sh), Self.yellow)
            streakIn(x, y, tag, sh)
            let slot = (sw - tag - gap * 2) / 7
            let size = min(slot * 0.92, labels ? 34 : 25)
            let cy = labels ? y + sh * 0.41 : y + sh / 2
            for (i, d) in s.week.enumerated() {
                let cx = x + tag + gap + slot * (CGFloat(i) + 0.5)
                if d.active {
                    let r = size / 2
                    asset(Self.sticker(d.art), size)?.draw(in: CGRect(x: cx - r, y: cy - r, width: size, height: size))
                    if d.today {
                        let mark = UIBezierPath()
                        mark.move(to: CGPoint(x: cx - r * 0.75, y: cy + r + 2.1))
                        mark.addQuadCurve(to: CGPoint(x: cx + r * 0.8, y: cy + r + 1.5), controlPoint: CGPoint(x: cx, y: cy + r - 0.1))
                        stroke(mark, Self.blue, 2.4)
                    }
                } else {
                    let r = size * 0.38
                    // today's ring is drawn by hand and doesn't quite close
                    let ring = d.today
                        ? UIBezierPath(arcCenter: CGPoint(x: cx, y: cy), radius: r, startAngle: -.pi / 3, endAngle: -.pi / 3 + .pi * 338 / 180, clockwise: true)
                        : UIBezierPath(ovalIn: CGRect(x: cx - r, y: cy - r, width: r * 2, height: r * 2))
                    stroke(ring, d.today ? Self.blue : Self.rule, d.today ? 2.4 : 2)
                }
                if labels { centered(d.label, .text, d.today ? Self.ink : Self.ink2, cx, y + sh - 8, 12, slot) }
            }
        }
    }

    private static func sticker(_ art: String) -> String {
        art == "sea" ? "st_bird" : paper[art] != nil ? "st_\(art)" : "st_star"
    }

    private func drawPuff(_ left: CGFloat, _ top: CGFloat, _ full: CGFloat) {
        let x = s.wide ? left + full * 0.06 : left, y = s.wide ? top + full * 0.17 : top, size = s.wide ? full * 0.82 : full
        let shadow = s.scene == "night" ? Self.hex(0x12103A, 0.33) : s.done || s.count > 0 ? Self.hex(0x201A40, 0.2) : Self.hex(0x17141C, 0.12)
        shadow.setFill()
        ctx.fillEllipse(in: CGRect(x: x + size * 0.1, y: y + size * 0.79, width: size * 0.82, height: size * 0.14))
        let box = CGRect(x: x, y: y, width: size, height: size)
        if let url = PuffStore.puffURL(s.face), let own = load(url, size * 4 / 3) {
            own.draw(in: box.insetBy(dx: -size / 6, dy: -size / 6)) // puff-widget.js leaves this much room for wings
        } else {
            asset("puff_pink", size)?.draw(in: box)
            drawFace(x, y, size / 240)
        }
    }

    /// The same eyes as assets/puff/puff.js, for the time before the app has sent a dressed Puff.
    private func drawFace(_ x: CGFloat, _ y: CGFloat, _ k: CGFloat) {
        ctx.saveGState()
        ctx.translateBy(x: x, y: y)
        ctx.scaleBy(x: k, y: k)
        let color = Self.hex(0x4A0F2A)
        if s.face == "awake" {
            color.setFill()
            ctx.fillEllipse(in: CGRect(x: 92, y: 136.5, width: 16, height: 23))
            ctx.fillEllipse(in: CGRect(x: 132, y: 134.5, width: 16, height: 23))
        } else {
            let happy = s.face == "happy", eyes = UIBezierPath()
            eyes.move(to: CGPoint(x: 90, y: happy ? 151 : 146))
            eyes.addQuadCurve(to: CGPoint(x: 110, y: happy ? 150 : 147), controlPoint: CGPoint(x: 100, y: happy ? 137 : 157))
            eyes.move(to: CGPoint(x: 130, y: happy ? 150 : 146))
            eyes.addQuadCurve(to: CGPoint(x: 150, y: happy ? 149 : 145), controlPoint: CGPoint(x: 140, y: happy ? 136 : 157))
            stroke(eyes, color, 5.5)
        }
        ctx.restoreGState()
    }

    // MARK: affirmation

    private func drawLine() {
        drawPaper(Self.paper[s.art] ?? 0xFFC1D6)
        switch Self.shape(CGSize(width: w, height: h)) {
        case .wide:
            let pad: CGFloat = 16, side = min(h - 30, w * 0.4), x = w - side - 17
            drawPicture(x, (h - side) / 2 + 2, side, 2.4, tape: true)
            words(s.line, .head, Self.ink, pad, pad - 2, x - pad - 14, h - pad * 2 - 34, min(34, h * 0.22), 15, 0.96)
            var left = pad
            if s.canBrowse {
                nextButton(pad + 16, h - pad - 15, 16)
                left += 41
            }
            words(s.strokesNote, .hand, Self.ink, left, h - pad - 25, x - left - 10, 20, 17, 12, 1)
        case .large:
            let pad: CGFloat = 20, side = min(w * 0.6, h * 0.55), top = h - side - 24
            words(s.line, .head, Self.ink, pad, pad - 3, w - pad * 2 - (s.canBrowse ? 46 : 0), top - pad - 14, 46, 20, 0.95)
            if s.canBrowse { nextButton(w - pad - 18, pad + 18, 19) }
            drawPicture(w - side - 26, top, side, 2.4, tape: true)
            let puff = min(w * 0.44, side * 0.86)
            drawPuff(8, h - puff * 0.98, puff)
            words(s.strokesNote, .hand, Self.ink, pad, top + 6, w - side - 26 - pad - 14, 50, 21, 14, 1)
        case .small:
            let pad: CGFloat = 14, side = min(w * 0.4, h * 0.38)
            drawPicture(w - side - 13, h - side - 13, side, 4, tape: false)
            words(s.line, .head, Self.ink, pad, pad - 2, w - pad * 2, h - side - pad - 22, 30, 14, 0.96)
            words(s.strokesNote, .hand, Self.ink, pad, h - pad - 34, w - side - pad - 24, 34, 15.5, 11, 1, fromBottom: true)
        }
    }

    /// One sheet of crayon-colored paper: keeps the strokes of the pink sheet and swaps its color.
    private func drawPaper(_ color: UInt32) {
        let all = CGRect(x: 0, y: 0, width: w, height: h)
        fill(all, Self.hex(color))
        guard let source = asset("sc_blush", max(w, h))?.cgImage, let filter = CIFilter(name: "CIColorMatrix") else { return }
        let k: CGFloat = 0.55, mean = 201.0 / 255 * k
        func part(_ shift: UInt32) -> CGFloat { CGFloat((color >> shift) & 255) / 255 - mean }
        filter.setValue(CIImage(cgImage: source), forKey: kCIInputImageKey)
        for name in ["inputRVector", "inputGVector", "inputBVector"] { filter.setValue(CIVector(x: 0, y: k, z: 0, w: 0), forKey: name) }
        filter.setValue(CIVector(x: part(16), y: part(8), z: part(0), w: 0), forKey: "inputBiasVector")
        let plain = CIContext(options: [.workingColorSpace: NSNull(), .useSoftwareRenderer: true])
        guard let out = filter.outputImage, let made = plain.createCGImage(out, from: CGRect(x: 0, y: 0, width: source.width, height: source.height)) else { return }
        cover(UIImage(cgImage: made), all)
    }

    /// Today's drawing on white paper, colored as far as today's strokes go.
    private func drawPicture(_ x: CGFloat, _ y: CGFloat, _ side: CGFloat, _ tilt: CGFloat, tape: Bool) {
        turned(tilt, x + side / 2, y + side / 2) {
            let box = CGRect(x: x, y: y, width: side, height: side)
            sheet(box, .white)
            let inner = box.insetBy(dx: side * 0.05, dy: side * 0.05)
            if s.done || s.browsing {
                asset("art_\(s.art)", side)?.draw(in: inner)
            } else {
                asset("line_\(s.art)", side)?.draw(in: inner)
                if s.count > 0 {
                    ctx.beginTransparencyLayer(auxiliaryInfo: nil)
                    drawStrokes(inner, s.count, fromGround: false)
                    asset("art_\(s.art)", side)?.draw(in: inner, blendMode: .sourceIn, alpha: 1)
                    ctx.endTransparencyLayer()
                }
            }
            guard tape else { return }
            let tw = side * 0.36, th = side * 0.13
            turned(-5, x + side / 2, y) {
                fill(CGRect(x: x + side / 2 - tw / 2, y: y - th * 0.62, width: tw, height: th), Self.hex(0xF3E3A2, 0.9))
            }
        }
    }

    private func nextButton(_ cx: CGFloat, _ cy: CGFloat, _ r: CGFloat) {
        UIColor.white.setFill()
        ctx.fillEllipse(in: CGRect(x: cx - r, y: cy - r, width: r * 2, height: r * 2))
        let a = r * 0.42, arrow = UIBezierPath()
        arrow.move(to: CGPoint(x: cx - a, y: cy))
        arrow.addLine(to: CGPoint(x: cx + a, y: cy))
        arrow.move(to: CGPoint(x: cx + a * 0.15, y: cy - a * 0.85))
        arrow.addLine(to: CGPoint(x: cx + a, y: cy))
        arrow.addLine(to: CGPoint(x: cx + a * 0.15, y: cy + a * 0.85))
        stroke(arrow, Self.ink, r * 0.15)
    }

    // MARK: crayon tools

    /// The zigzag of puff-crayon.js: 33 diagonal strokes from one corner to the other.
    private func drawStrokes(_ box: CGRect, _ count: Int, fromGround: Bool) {
        let n = min(PuffWidgetState.strokes, count), path = UIBezierPath()
        for i in 0...n {
            let d = 600 * CGFloat(i) / CGFloat(PuffWidgetState.strokes), a = min(d, 300), b = max(0, d - 300)
            let p = CGPoint(x: 8 + (i % 2 == 1 ? a : b) * 0.947, y: 8 + (i % 2 == 1 ? b : a) * 0.947)
            if i == 0 { path.move(to: p) } else { path.addLine(to: p) }
        }
        ctx.saveGState()
        ctx.clip(to: box)
        ctx.translateBy(x: box.minX, y: fromGround ? box.maxY : box.minY)
        ctx.scaleBy(x: box.width / 300, y: (fromGround ? -1 : 1) * box.height / 300)
        stroke(path, .black, n >= PuffWidgetState.strokes ? 62 : 26)
        ctx.restoreGState()
    }

    /// Paper: square corners and the one shadow the design allows.
    private func sheet(_ box: CGRect, _ color: UIColor) {
        ctx.saveGState()
        ctx.setShadow(offset: CGSize(width: 0, height: 5), blur: 11, color: Self.hex(0x281908, 0.3).cgColor)
        fill(box.insetBy(dx: 3, dy: 3), color)
        ctx.restoreGState()
        fill(CGRect(x: box.minX - 0.4, y: box.minY + 0.4, width: box.width + 0.8, height: box.height + 0.8), Self.hex(0x281908, 0.14))
        fill(box, color)
    }

    private func fill(_ box: CGRect, _ color: UIColor) {
        color.setFill()
        ctx.fill(box)
    }

    private func stroke(_ path: UIBezierPath, _ color: UIColor, _ width: CGFloat) {
        path.lineWidth = width
        path.lineCapStyle = .round
        path.lineJoinStyle = .round
        color.setStroke()
        path.stroke()
    }

    private func turned(_ degrees: CGFloat, _ cx: CGFloat, _ cy: CGFloat, _ draw: () -> Void) {
        ctx.saveGState()
        ctx.translateBy(x: cx, y: cy)
        ctx.rotate(by: degrees * .pi / 180)
        ctx.translateBy(x: -cx, y: -cy)
        draw()
        ctx.restoreGState()
    }

    private func cover(_ name: String, _ box: CGRect, tint: UIColor? = nil, mode: CGBlendMode = .normal, alpha: CGFloat = 1) {
        guard let image = asset(name, max(box.width, box.height)) else { return }
        cover(tint.map { image.withTintColor($0, renderingMode: .alwaysOriginal) } ?? image, box, mode: mode, alpha: alpha)
    }

    /// Fills the box and keeps the ground in view when the widget is an unusual shape.
    private func cover(_ image: UIImage, _ box: CGRect, mode: CGBlendMode = .normal, alpha: CGFloat = 1) {
        let k = max(box.width / image.size.width, box.height / image.size.height)
        let iw = image.size.width * k, ih = image.size.height * k
        ctx.saveGState()
        ctx.clip(to: box)
        image.draw(in: CGRect(x: box.minX - (iw - box.width) * 0.7, y: box.maxY - ih, width: iw, height: ih), blendMode: mode, alpha: alpha)
        ctx.restoreGState()
    }

    static func file(_ name: String, _ type: String) -> URL? {
        Bundle(for: PuffWidgetArt.self).url(forResource: name, withExtension: type)
    }

    private func asset(_ name: String, _ size: CGFloat) -> UIImage? {
        Self.file(name, "webp").flatMap { load($0, size) }
    }

    /// Reads a picture no larger than it will be drawn; widgets have very little memory.
    private func load(_ url: URL, _ size: CGFloat) -> UIImage? {
        guard let source = CGImageSourceCreateWithURL(url as CFURL, nil),
              let info = CGImageSourceCopyPropertiesAtIndex(source, 0, nil) as? [CFString: Any],
              let pw = info[kCGImagePropertyPixelWidth] as? CGFloat, let ph = info[kCGImagePropertyPixelHeight] as? CGFloat else { return nil }
        let longest = min(max(pw, ph), (size * scale * max(pw, ph) / min(pw, ph)).rounded(.up))
        let options: [CFString: Any] = [
            kCGImageSourceCreateThumbnailFromImageAlways: true,
            kCGImageSourceThumbnailMaxPixelSize: longest,
            kCGImageSourceShouldCacheImmediately: true,
        ]
        return CGImageSourceCreateThumbnailAtIndex(source, 0, options as CFDictionary).map { UIImage(cgImage: $0) }
    }

    private static func hex(_ rgb: UInt32, _ alpha: CGFloat = 1) -> UIColor {
        UIColor(red: CGFloat((rgb >> 16) & 255) / 255, green: CGFloat((rgb >> 8) & 255) / 255, blue: CGFloat(rgb & 255) / 255, alpha: alpha)
    }

    // MARK: words

    private enum Face: String { case head, text, hand }

    private static let descriptors: [String: CTFontDescriptor] = {
        var out: [String: CTFontDescriptor] = [:]
        for name in ["head", "text", "hand"] {
            guard let url = file("puff_\(name)", "ttf"),
                  let all = CTFontManagerCreateFontDescriptorsFromURL(url as CFURL) as? [CTFontDescriptor] else { continue }
            out[name] = all.first
        }
        return out
    }()

    private func font(_ face: Face, _ size: CGFloat) -> UIFont {
        guard let d = Self.descriptors[face.rawValue] else { return .systemFont(ofSize: size, weight: .heavy) }
        return CTFontCreateWithFontDescriptor(d, size, nil) as UIFont
    }

    private func styled(_ value: String, _ face: Face, _ size: CGFloat, _ color: UIColor) -> NSAttributedString {
        NSAttributedString(string: value, attributes: [.font: font(face, size), .foregroundColor: color, .kern: face == .head ? -0.025 * size : 0])
    }

    private func draw(_ value: NSAttributedString, x: CGFloat, baseline: CGFloat) {
        ctx.saveGState()
        ctx.textMatrix = .identity
        ctx.translateBy(x: x, y: baseline)
        ctx.scaleBy(x: 1, y: -1)
        ctx.textPosition = .zero
        CTLineDraw(CTLineCreateWithAttributedString(value), ctx)
        ctx.restoreGState()
    }

    private func width(_ value: NSAttributedString) -> CGFloat {
        CGFloat(CTLineGetTypographicBounds(CTLineCreateWithAttributedString(value), nil, nil, nil))
    }

    private func centered(_ value: String, _ face: Face, _ color: UIColor, _ cx: CGFloat, _ baseline: CGFloat, _ size: CGFloat, _ most: CGFloat) {
        var text = styled(value, face, size, color)
        let full = width(text)
        if full > most { text = styled(value, face, size * most / full, color) }
        draw(text, x: cx - width(text) / 2, baseline: baseline)
    }

    /// Writes text as large as the box allows and returns the height it used.
    @discardableResult
    private func words(_ value: String, _ face: Face, _ color: UIColor, _ x: CGFloat, _ y: CGFloat, _ maxW: CGFloat, _ maxH: CGFloat,
                       _ start: CGFloat, _ least: CGFloat, _ leading: CGFloat, fromBottom: Bool = false) -> CGFloat {
        var size = start
        let tidy = start * 0.8, free = !value.contains("\n")
        func measure(_ text: String) -> CGFloat { width(styled(text, face, size, color)) }
        var lines: [String] = []
        while true {
            lines = wrap(value, maxW, measure)
            var fits = CGFloat(lines.count) * size * leading <= maxH + 1 && lines.allSatisfy { measure($0) <= maxW + 0.5 }
            // a slightly smaller size is better than one short word alone on the last line
            if size > tidy, lines.count > 1, free, let end = lines.last { fits = fits && (end.contains(" ") || measure(end) > maxW * 0.35) }
            if fits || size <= least { break }
            size = max(least, size - 0.5)
        }
        // even lines out, so a long line is never followed by a single short word
        if lines.count > 1, free {
            var narrow = maxW - 4
            while narrow > maxW * 0.5 {
                let even = wrap(value, narrow, measure)
                guard even.count == lines.count, even.allSatisfy({ measure($0) <= narrow }) else { break }
                lines = even
                narrow -= 4
            }
        }
        let room = max(1, Int((maxH + 1) / (size * leading)))
        if lines.count > room {
            lines = Array(lines.prefix(room))
            var last = lines[room - 1]
            while last.count > 1, measure(last + "…") > maxW { last.removeLast() }
            lines[room - 1] = last.trimmingCharacters(in: .whitespaces) + "…"
        }
        let used = CGFloat(lines.count) * size * leading
        let top = fromBottom ? y + maxH - used : y
        for (i, text) in lines.enumerated() {
            draw(styled(text, face, size, color), x: x, baseline: top + size * 0.82 + CGFloat(i) * size * leading)
        }
        return used
    }

    private func wrap(_ value: String, _ most: CGFloat, _ measure: (String) -> CGFloat) -> [String] {
        var out: [String] = []
        for part in value.components(separatedBy: "\n") {
            var line = ""
            for bit in pieces(part) {
                if !line.isEmpty, measure((line + bit).trimmingCharacters(in: .whitespaces)) > most {
                    out.append(line.trimmingCharacters(in: .whitespaces))
                    line = bit.trimmingCharacters(in: .whitespaces)
                } else { line += bit }
            }
            line = line.trimmingCharacters(in: .whitespaces)
            if !line.isEmpty { out.append(line) }
        }
        return out
    }

    /// Words with the space before them; Chinese may break after any character except before punctuation.
    private func pieces(_ part: String) -> [String] {
        var out: [String] = [], bit = ""
        for ch in part {
            let cjk = ch.unicodeScalars.first.map { (0x3400...0x9FFF).contains($0.value) } ?? false
            if ch == " " || cjk, !bit.isEmpty {
                out.append(bit)
                bit = ""
            }
            bit.append(ch)
        }
        if !bit.isEmpty { out.append(bit) }
        return out
    }
}
