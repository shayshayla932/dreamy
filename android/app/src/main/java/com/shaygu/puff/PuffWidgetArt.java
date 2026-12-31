package com.shaygu.puff;

import android.content.Context;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.BlurMaskFilter;
import android.graphics.Canvas;
import android.graphics.ColorMatrix;
import android.graphics.ColorMatrixColorFilter;
import android.graphics.Paint;
import android.graphics.Path;
import android.graphics.PorterDuff;
import android.graphics.PorterDuffColorFilter;
import android.graphics.PorterDuffXfermode;
import android.graphics.Rect;
import android.graphics.RectF;
import android.graphics.Typeface;
import java.io.File;
import java.io.InputStream;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * Draws a whole widget as one picture. Widgets can't use custom fonts, masks or tilted paper,
 * and the crayon look (docs/design/crayon-style.md) needs all three. Sizes are in dp.
 * ios-widget/PuffWidgetArt.swift is the same drawing for iOS; change both together.
 */
final class PuffWidgetArt {
  static final String ROOT = "public/assets/";
  private static final int INK = 0xFF17141C;
  private static final int INK_2 = 0xFF5E5966;
  private static final int YELLOW = 0xFFFFD23F;
  private static final int BLUE = 0xFF2F55E8;
  private static final int LINE = 0xFFE9E5EC;

  private static final Map<String, Integer> PAPER = new HashMap<>();

  static {
    PAPER.put("flower", 0xFFFFC1D6);
    PAPER.put("door", 0xFFFFD94F);
    PAPER.put("heart", 0xFFFFB3A8);
    PAPER.put("moon", 0xFFC3AEF5);
    PAPER.put("orange", 0xFFFFC08A);
    PAPER.put("path", 0xFFBFE3A8);
    PAPER.put("rainbow", 0xFFA6D2FF);
    PAPER.put("sea", 0xFFA6D2FF);
  }

  enum Shape { SMALL, WIDE, LARGE }

  static Shape shape(float w, float h) {
    if (w >= h * 1.45f) return Shape.WIDE;
    return w >= 250 && h >= 230 ? Shape.LARGE : Shape.SMALL;
  }

  private final Context context;
  private final Canvas canvas;
  private final float w;
  private final float h;
  private final PuffWidgetState s;
  private final float scale;
  private final Typeface head;
  private final Typeface text;
  private final Typeface hand;

  private PuffWidgetArt(Context context, Canvas canvas, float w, float h, float scale, PuffWidgetState s) {
    this.context = context;
    this.canvas = canvas;
    this.w = w;
    this.h = h;
    this.scale = scale;
    this.s = s;
    head = font("head");
    text = font("text");
    hand = font("hand");
  }

  static Bitmap checkin(Context context, float w, float h, float scale, float radius, PuffWidgetState s) {
    return paint(context, w, h, scale, radius, s, true);
  }

  static Bitmap line(Context context, float w, float h, float scale, float radius, PuffWidgetState s) {
    return paint(context, w, h, scale, radius, s, false);
  }

  private static Bitmap paint(
      Context context, float w, float h, float scale, float radius, PuffWidgetState s, boolean checkin) {
    Bitmap out =
        Bitmap.createBitmap(Math.round(w * scale), Math.round(h * scale), Bitmap.Config.ARGB_8888);
    Canvas canvas = new Canvas(out);
    canvas.scale(scale, scale);
    PuffWidgetArt art = new PuffWidgetArt(context, canvas, w, h, scale, s);
    if (checkin) art.drawCheckin();
    else art.drawLine();
    art.roundCorners(radius);
    return out;
  }

  /* ---------- check-in ---------- */

  private void drawCheckin() {
    Shape shape = shape(w, h);
    boolean night = "night".equals(s.scene);
    drawScene(shape, night);
    // once the evening or day sky is colored in, ink still reads well on it; at night the words turn white
    int ink = night ? 0xFFFFFFFF : INK;
    int soft = night ? 0xFFE6E0FA : "evening".equals(s.scene) || s.count > 0 || s.done ? INK : INK_2;
    if (shape == Shape.WIDE) {
      float pad = 16;
      boolean low = h < 140;
      float stripH = low ? 36 : 46;
      float room = h - pad * 2 - stripH - 8;
      float puff = Math.min(h * 1.02f, w * 0.44f);
      float column = w - puff * 0.86f - pad;
      float used = words(s.headline, head, ink, pad, pad - 1, column, low ? room + 4 : room - 20, Math.min(31, h * 0.2f), 18, 0.94f, false);
      if (!low) words(s.note, hand, soft, pad, pad + used + 3, column - (s.wide ? 18 : 0), 22, 17.5f, 13, 1.05f, false);
      drawPuff(w - puff * 0.98f, h - puff * 0.93f, puff);
      drawStrip(pad, h - pad - stripH + 2, Math.min(w - puff * 0.8f - pad, 244), stripH, false);
    } else if (shape == Shape.LARGE) {
      float pad = 20;
      float stripH = 66;
      float used = words(s.headline, head, ink, pad, pad - 4, w * 0.74f, h * 0.3f, Math.min(48, w * 0.14f), 26, 0.94f, false);
      if (h >= 300) words(s.note, hand, soft, pad, pad + used + 4, w * 0.66f, 26, 21, 15, 1.05f, false);
      float puff = Math.min(w * 0.6f, h * 0.56f);
      drawPuff(w - puff * 1.06f, h - stripH - pad - puff * 0.8f, puff);
      drawStrip(pad - 2, h - pad - stripH + 4, w - pad * 2 + 4, stripH, true);
    } else {
      float pad = 14;
      boolean low = h < 140;
      float puff = Math.min(w * 0.7f, h * (low ? 0.6f : 0.7f));
      float used = words(s.headline, head, ink, pad, pad - 2, w - pad * 2, h * 0.36f, Math.min(27, w * 0.15f), 15, 0.94f, false);
      if (h > 190) words(s.note, hand, soft, pad, pad + used + 3, w - pad * 2, 38, 17, 13, 1.05f, false);
      drawPuff(w - puff * 0.98f, h - puff * 0.93f, puff);
      if (low) drawTag(pad - 2, h - pad - 38, 38, 40, -3);
      else drawTag(pad - 2, h - pad - 48, 46, 48, -3);
    }
  }

  private void drawScene(Shape shape, boolean night) {
    String size = shape == Shape.WIDE ? "wide" : "sq";
    canvas.drawColor(night ? 0xFF2A2360 : "evening".equals(s.scene) ? 0xFFF4EDFF : 0xFFFFFFFF);
    RectF all = new RectF(0, 0, w, h);
    boolean full = s.done;
    if (!full) {
      Paint pencil = new Paint(Paint.FILTER_BITMAP_FLAG);
      pencil.setColorFilter(new PorterDuffColorFilter(night ? 0xFFC9BEF5 : INK, PorterDuff.Mode.SRC_IN));
      pencil.setAlpha(night ? 190 : 150);
      cover("wl_" + (night ? "night" : "day") + "_" + size, all, pencil);
    }
    String scene = "wd_" + s.scene + "_" + size;
    if (full) cover(scene, all, new Paint(Paint.FILTER_BITMAP_FLAG));
    else if (s.count > 0) {
      canvas.saveLayer(all, null);
      // color grows from the ground up, so the words stay on clean paper as long as possible
      drawStrokes(new RectF(-w * 0.06f, -h * 0.02f, w * 1.02f, h * 1.08f), s.count, true);
      Paint in = new Paint(Paint.FILTER_BITMAP_FLAG);
      in.setXfermode(new PorterDuffXfermode(PorterDuff.Mode.SRC_IN));
      cover(scene, all, in);
      canvas.restore();
    }
  }

  /** Streak on a torn yellow tag, for the small size. */
  private void drawTag(float x, float y, float tw, float th, float tilt) {
    canvas.save();
    canvas.rotate(tilt, x + tw / 2, y + th / 2);
    sheet(x, y, tw, th, YELLOW);
    streakIn(x, y, tw, th);
    canvas.restore();
  }

  private void streakIn(float x, float y, float tw, float th) {
    if (s.streak == 0) {
      bitmapIn(asset("crayon/st_crayons.webp", 28), new RectF(x + tw / 2 - 13, y + 5, x + tw / 2 + 13, y + 31), null);
      centered(s.copy.optString("start"), text, INK, x + tw / 2, y + th - 7, 10.5f, tw - 6);
      return;
    }
    centered(String.valueOf(s.streak), head, INK, x + tw / 2, y + th * 0.6f, th * 0.56f, tw - 8);
    centered(s.copy.optString(s.streak == 1 ? "day1" : "days"), text, INK, x + tw / 2, y + th - 7, 11, tw - 6);
  }

  /** A strip of paper with the streak and the last seven days, stickers where there was practice. */
  private void drawStrip(float x, float y, float sw, float sh, boolean labels) {
    canvas.save();
    canvas.rotate(-0.7f, x + sw / 2, y + sh / 2);
    sheet(x, y, sw, sh, 0xFFFFFFFF);
    float tag = labels ? 58 : 42;
    fill(x, y, tag, sh, YELLOW);
    streakIn(x, y, tag, sh);
    float gap = labels ? 8 : 5;
    float slot = (sw - tag - gap * 2) / 7;
    float size = Math.min(slot * 0.92f, labels ? 34 : 25);
    float cy = labels ? y + sh * 0.41f : y + sh / 2;
    for (int i = 0; i < 7; i++) {
      PuffWidgetState.Day d = s.week.get(i);
      float cx = x + tag + gap + slot * (i + 0.5f);
      Paint ring = new Paint(Paint.ANTI_ALIAS_FLAG);
      ring.setStyle(Paint.Style.STROKE);
      if (d.active) {
        float r = size / 2;
        bitmapIn(asset("crayon/" + sticker(d.art) + ".webp", size), new RectF(cx - r, cy - r, cx + r, cy + r), null);
        if (d.today) scribble(cx, cy + r + 1.5f, r);
      } else {
        ring.setColor(d.today ? BLUE : LINE);
        ring.setStrokeWidth(d.today ? 2.4f : 2);
        ring.setStrokeCap(Paint.Cap.ROUND);
        float r = size * 0.38f;
        if (d.today) {
          // a hand-drawn ring that doesn't quite close
          canvas.drawArc(new RectF(cx - r, cy - r * 1.04f, cx + r * 1.03f, cy + r), -60, 338, false, ring);
        } else canvas.drawCircle(cx, cy, r, ring);
      }
      if (labels) centered(d.label, text, d.today ? INK : INK_2, cx, y + sh - 8, 12, slot);
    }
    canvas.restore();
  }

  private void scribble(float cx, float cy, float r) {
    Paint p = new Paint(Paint.ANTI_ALIAS_FLAG);
    p.setStyle(Paint.Style.STROKE);
    p.setStrokeCap(Paint.Cap.ROUND);
    p.setColor(BLUE);
    p.setStrokeWidth(2.4f);
    Path line = new Path();
    line.moveTo(cx - r * 0.75f, cy + 0.6f);
    line.quadTo(cx, cy - 1.6f, cx + r * 0.8f, cy);
    canvas.drawPath(line, p);
  }

  private static String sticker(String art) {
    return "sea".equals(art) ? "st_bird" : PAPER.containsKey(art) ? "st_" + art : "st_star";
  }

  private void drawPuff(float x, float y, float size) {
    if (s.wide) {
      x += size * 0.06f;
      y += size * 0.17f;
      size *= 0.82f;
    }
    Paint shadow = new Paint(Paint.ANTI_ALIAS_FLAG);
    shadow.setColor("night".equals(s.scene) ? 0x5512103A : s.done || s.count > 0 ? 0x33201A40 : 0x1F17141C);
    canvas.drawOval(new RectF(x + size * 0.1f, y + size * 0.79f, x + size * 0.92f, y + size * 0.93f), shadow);
    RectF box = new RectF(x, y, x + size, y + size);
    File dressed = AffirmStore.puffFile(context, s.face);
    Bitmap own = dressed.exists() ? decodeFile(dressed, size * 4 / 3) : null;
    if (own != null) {
      float margin = size / 6; // puff-widget.js leaves this much room around Puff for wings
      box.inset(-margin, -margin);
      bitmapIn(own, box, null);
    } else {
      bitmapIn(asset("crayon/puff_pink.webp", size), box, null);
      drawFace(x, y, size / 240f);
    }
  }

  /** The same eyes as assets/puff/puff.js, for the time before the app has sent a dressed Puff. */
  private void drawFace(float x, float y, float k) {
    canvas.save();
    canvas.translate(x, y);
    canvas.scale(k, k);
    Paint p = new Paint(Paint.ANTI_ALIAS_FLAG);
    p.setColor(0xFF4A0F2A);
    if ("awake".equals(s.face)) {
      canvas.drawOval(new RectF(92, 136.5f, 108, 159.5f), p);
      canvas.drawOval(new RectF(132, 134.5f, 148, 157.5f), p);
    } else {
      p.setStyle(Paint.Style.STROKE);
      p.setStrokeWidth(5.5f);
      p.setStrokeCap(Paint.Cap.ROUND);
      boolean happy = "happy".equals(s.face);
      Path eyes = new Path();
      eyes.moveTo(90, happy ? 151 : 146);
      eyes.quadTo(100, happy ? 137 : 157, 110, happy ? 150 : 147);
      eyes.moveTo(130, happy ? 150 : 146);
      eyes.quadTo(140, happy ? 136 : 157, 150, happy ? 149 : 145);
      canvas.drawPath(eyes, p);
    }
    canvas.restore();
  }

  /* ---------- affirmation ---------- */

  private void drawLine() {
    Shape shape = shape(w, h);
    Integer paper = PAPER.get(s.art);
    drawPaper(paper == null ? PAPER.get("flower") : paper);
    if (shape == Shape.WIDE) {
      float pad = 16;
      float side = Math.min(h - 30, w * 0.4f);
      float x = w - side - 17;
      float foot = 34;
      drawPicture(x, (h - side) / 2 + 2, side, 2.4f, true);
      words(s.line, head, INK, pad, pad - 2, x - pad - 14, h - pad * 2 - foot, Math.min(34, h * 0.22f), 15, 0.96f, false);
      float left = pad;
      if (s.canBrowse) {
        nextButton(pad + 16, h - pad - 15, 16);
        left += 41;
      }
      words(s.strokesNote, hand, INK, left, h - pad - 25, x - left - 10, 20, 17, 12, 1, false);
    } else if (shape == Shape.LARGE) {
      float pad = 20;
      float side = Math.min(w * 0.6f, h * 0.55f);
      float top = h - side - 24;
      words(s.line, head, INK, pad, pad - 3, w - pad * 2 - (s.canBrowse ? 46 : 0), top - pad - 14, 46, 20, 0.95f, false);
      if (s.canBrowse) nextButton(w - pad - 18, pad + 18, 19);
      drawPicture(w - side - 26, top, side, 2.4f, true);
      float puff = Math.min(w * 0.44f, side * 0.86f);
      drawPuff(8, h - puff * 0.98f, puff);
      words(s.strokesNote, hand, INK, pad, top + 6, w - side - 26 - pad - 14, 50, 21, 14, 1, false);
    } else {
      float pad = 14;
      float side = Math.min(w * 0.4f, h * 0.38f);
      drawPicture(w - side - 13, h - side - 13, side, 4, false);
      words(s.line, head, INK, pad, pad - 2, w - pad * 2, h - side - pad - 22, 30, 14, 0.96f, false);
      words(s.strokesNote, hand, INK, pad, h - pad - 34, w - side - pad - 24, 34, 15.5f, 11, 1, true);
    }
  }

  /** One sheet of crayon-colored paper in the color of the drawing. */
  private void drawPaper(int color) {
    Paint p = new Paint(Paint.FILTER_BITMAP_FLAG);
    // keeps the strokes of the pink sheet and swaps its color
    float k = 0.55f;
    float mean = 201 * k;
    p.setColorFilter(
        new ColorMatrixColorFilter(
            new ColorMatrix(
                new float[] {
                  0, k, 0, 0, ((color >> 16) & 255) - mean,
                  0, k, 0, 0, ((color >> 8) & 255) - mean,
                  0, k, 0, 0, (color & 255) - mean,
                  0, 0, 0, 1, 0
                })));
    cover("sc_blush", new RectF(0, 0, w, h), p);
  }

  /** Today's drawing on white paper, colored as far as today's strokes go. */
  private void drawPicture(float x, float y, float side, float tilt, boolean tape) {
    canvas.save();
    canvas.rotate(tilt, x + side / 2, y + side / 2);
    sheet(x, y, side, side, 0xFFFFFFFF);
    float edge = side * 0.05f;
    RectF inner = new RectF(x + edge, y + edge, x + side - edge, y + side - edge);
    boolean full = s.done || s.browsing;
    Paint smooth = new Paint(Paint.FILTER_BITMAP_FLAG);
    if (!full) bitmapIn(asset("crayon/line_" + s.art + ".webp", side), inner, null);
    if (full) bitmapIn(asset("crayon/art_" + s.art + ".webp", side), inner, null);
    else if (s.count > 0) {
      canvas.saveLayer(inner, null);
      drawStrokes(inner, s.count, false);
      smooth.setXfermode(new PorterDuffXfermode(PorterDuff.Mode.SRC_IN));
      bitmapIn(asset("crayon/art_" + s.art + ".webp", side), inner, smooth);
      canvas.restore();
    }
    if (tape) {
      float tw = side * 0.36f;
      float th = side * 0.13f;
      canvas.rotate(-5, x + side / 2, y);
      fill(x + side / 2 - tw / 2, y - th * 0.62f, tw, th, 0xE6F3E3A2);
    }
    canvas.restore();
  }

  private void nextButton(float cx, float cy, float r) {
    Paint p = new Paint(Paint.ANTI_ALIAS_FLAG);
    p.setColor(0xFFFFFFFF);
    canvas.drawCircle(cx, cy, r, p);
    p.setColor(INK);
    p.setStyle(Paint.Style.STROKE);
    p.setStrokeWidth(r * 0.15f);
    p.setStrokeCap(Paint.Cap.ROUND);
    p.setStrokeJoin(Paint.Join.ROUND);
    float a = r * 0.42f;
    Path arrow = new Path();
    arrow.moveTo(cx - a, cy);
    arrow.lineTo(cx + a, cy);
    arrow.moveTo(cx + a * 0.15f, cy - a * 0.85f);
    arrow.lineTo(cx + a, cy);
    arrow.lineTo(cx + a * 0.15f, cy + a * 0.85f);
    canvas.drawPath(arrow, p);
  }

  /* ---------- crayon tools ---------- */

  /** The zigzag of puff-crayon.js: 33 diagonal strokes from one corner to the other. */
  private void drawStrokes(RectF box, int count, boolean fromGround) {
    int n = Math.min(PuffWidgetState.STROKES, count);
    Paint p = new Paint(Paint.ANTI_ALIAS_FLAG);
    p.setStyle(Paint.Style.STROKE);
    p.setStrokeCap(Paint.Cap.ROUND);
    p.setStrokeJoin(Paint.Join.ROUND);
    canvas.save();
    canvas.clipRect(box);
    canvas.translate(box.left, fromGround ? box.bottom : box.top);
    canvas.scale(box.width() / 300, (fromGround ? -1 : 1) * box.height() / 300);
    p.setStrokeWidth(n >= PuffWidgetState.STROKES ? 62 : 26);
    Path path = new Path();
    for (int i = 0; i <= n; i++) {
      float d = 600f * i / PuffWidgetState.STROKES;
      float a = Math.min(d, 300);
      float b = Math.max(0, d - 300);
      float px = 8 + (i % 2 == 1 ? a : b) * 0.947f;
      float py = 8 + (i % 2 == 1 ? b : a) * 0.947f;
      if (i == 0) path.moveTo(px, py);
      else path.lineTo(px, py);
    }
    canvas.drawPath(path, p);
    canvas.restore();
  }

  /** Paper: square corners and the one shadow the design allows. */
  private void sheet(float x, float y, float sw, float sh, int color) {
    Paint soft = new Paint(Paint.ANTI_ALIAS_FLAG);
    soft.setColor(0x4D281908);
    soft.setMaskFilter(new BlurMaskFilter(5 * scale, BlurMaskFilter.Blur.NORMAL));
    canvas.drawRect(x + 4, y + 7, x + sw - 4, y + sh + 4, soft);
    Paint close = new Paint(Paint.ANTI_ALIAS_FLAG);
    close.setColor(0x24281908);
    canvas.drawRect(x - 0.4f, y + 0.4f, x + sw + 0.4f, y + sh + 1.2f, close);
    fill(x, y, sw, sh, color);
  }

  private void fill(float x, float y, float fw, float fh, int color) {
    Paint p = new Paint(Paint.ANTI_ALIAS_FLAG);
    p.setColor(color);
    canvas.drawRect(x, y, x + fw, y + fh, p);
  }

  /** Fills the box and keeps the ground in view when the widget is an unusual shape. */
  private void cover(String name, RectF box, Paint paint) {
    Bitmap b = asset("crayon/" + name + ".webp", Math.max(box.width(), box.height()));
    if (b == null) return;
    float k = Math.max(box.width() / b.getWidth(), box.height() / b.getHeight());
    int cw = Math.round(box.width() / k);
    int ch = Math.round(box.height() / k);
    int left = Math.round((b.getWidth() - cw) * 0.7f);
    int top = b.getHeight() - ch;
    canvas.drawBitmap(b, new Rect(left, top, left + cw, top + ch), box, paint);
    b.recycle();
  }

  private void bitmapIn(Bitmap b, RectF box, Paint paint) {
    if (b == null) return;
    canvas.drawBitmap(b, null, box, paint == null ? new Paint(Paint.FILTER_BITMAP_FLAG) : paint);
    b.recycle();
  }

  private Bitmap asset(String path, float size) {
    BitmapFactory.Options o = new BitmapFactory.Options();
    o.inJustDecodeBounds = true;
    try (InputStream in = context.getAssets().open(ROOT + path)) {
      BitmapFactory.decodeStream(in, null, o);
    } catch (Exception e) {
      return null;
    }
    halve(o, size);
    try (InputStream in = context.getAssets().open(ROOT + path)) {
      return BitmapFactory.decodeStream(in, null, o);
    } catch (Exception e) {
      return null;
    }
  }

  private Bitmap decodeFile(File file, float size) {
    BitmapFactory.Options o = new BitmapFactory.Options();
    o.inJustDecodeBounds = true;
    BitmapFactory.decodeFile(file.getPath(), o);
    halve(o, size);
    return BitmapFactory.decodeFile(file.getPath(), o);
  }

  private void halve(BitmapFactory.Options o, float size) {
    o.inSampleSize = 1;
    while (Math.min(o.outWidth, o.outHeight) / (o.inSampleSize * 2) >= size * scale) o.inSampleSize *= 2;
    o.inJustDecodeBounds = false;
    o.inScaled = false;
  }

  private void roundCorners(float radius) {
    if (radius <= 0) return;
    Path corners = new Path();
    corners.addRect(new RectF(-1, -1, w + 1, h + 1), Path.Direction.CW);
    corners.addRoundRect(new RectF(0, 0, w, h), radius, radius, Path.Direction.CCW);
    Paint p = new Paint(Paint.ANTI_ALIAS_FLAG);
    p.setXfermode(new PorterDuffXfermode(PorterDuff.Mode.CLEAR));
    canvas.drawPath(corners, p);
  }

  /* ---------- words ---------- */

  private Typeface font(String name) {
    try {
      return Typeface.createFromAsset(context.getAssets(), ROOT + "widgets/puff_" + name + ".ttf");
    } catch (RuntimeException e) {
      return Typeface.DEFAULT_BOLD;
    }
  }

  private void centered(String value, Typeface face, int color, float cx, float baseline, float size, float max) {
    Paint p = new Paint(Paint.ANTI_ALIAS_FLAG | Paint.SUBPIXEL_TEXT_FLAG);
    p.setTypeface(face);
    p.setColor(color);
    p.setTextAlign(Paint.Align.CENTER);
    p.setTextSize(size);
    float width = p.measureText(value);
    if (width > max) p.setTextSize(size * max / width);
    canvas.drawText(value, cx, baseline, p);
  }

  /** Writes text as large as the box allows and returns the height it used. */
  private float words(
      String value, Typeface face, int color, float x, float y, float maxW, float maxH,
      float size, float min, float leading, boolean fromBottom) {
    Paint p = new Paint(Paint.ANTI_ALIAS_FLAG | Paint.SUBPIXEL_TEXT_FLAG);
    p.setTypeface(face);
    p.setColor(color);
    if (face == head) p.setLetterSpacing(-0.025f);
    List<String> lines;
    float tidy = size * 0.8f;
    while (true) {
      p.setTextSize(size);
      lines = wrap(value, p, maxW);
      boolean fits = lines.size() * size * leading <= maxH + 1;
      for (String l : lines) fits &= p.measureText(l) <= maxW + 0.5f;
      // a slightly smaller size is better than one short word alone on the last line
      if (size > tidy && lines.size() > 1 && !value.contains("\n")) {
        String end = lines.get(lines.size() - 1);
        fits &= end.contains(" ") || p.measureText(end) > maxW * 0.35f;
      }
      if (fits || size <= min) break;
      size = Math.max(min, size - 0.5f);
    }
    // even lines out, so a long line is never followed by a single short word
    if (lines.size() > 1 && !value.contains("\n")) {
      for (float narrow = maxW - 4; narrow > maxW * 0.5f; narrow -= 4) {
        List<String> even = wrap(value, p, narrow);
        boolean fits = even.size() == lines.size();
        for (String l : even) fits &= p.measureText(l) <= narrow;
        if (!fits) break;
        lines = even;
      }
    }
    int room = Math.max(1, (int) Math.floor((maxH + 1) / (size * leading)));
    if (lines.size() > room) {
      lines = new ArrayList<>(lines.subList(0, room));
      String last = lines.get(room - 1);
      while (last.length() > 1 && p.measureText(last + "…") > maxW) last = last.substring(0, last.length() - 1);
      lines.set(room - 1, last.trim() + "…");
    }
    float used = lines.size() * size * leading;
    float top = fromBottom ? y + maxH - used : y;
    for (int i = 0; i < lines.size(); i++) {
      canvas.drawText(lines.get(i), x, top + size * 0.82f + i * size * leading, p);
    }
    return used;
  }

  private static List<String> wrap(String value, Paint p, float max) {
    List<String> out = new ArrayList<>();
    for (String part : value.split("\n")) {
      String line = "";
      for (String bit : pieces(part)) {
        if (!line.isEmpty() && p.measureText((line + bit).trim()) > max) {
          out.add(line.trim());
          line = bit.trim();
        } else line += bit;
      }
      if (!line.trim().isEmpty()) out.add(line.trim());
    }
    return out;
  }

  /** Words with the space before them; Chinese may break after any character except before punctuation. */
  private static List<String> pieces(String part) {
    List<String> out = new ArrayList<>();
    StringBuilder bit = new StringBuilder();
    for (int i = 0; i < part.length(); i++) {
      char ch = part.charAt(i);
      boolean cjk = ch >= 0x3400 && ch <= 0x9FFF;
      if ((ch == ' ' || cjk) && bit.length() > 0) {
        out.add(bit.toString());
        bit.setLength(0);
      }
      bit.append(ch);
    }
    if (bit.length() > 0) out.add(bit.toString());
    return out;
  }
}
