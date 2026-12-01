package dev.tokuly.sdk;

import java.io.EOFException;
import java.io.IOException;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.util.Collections;
import java.util.Map;

/** A server-streaming Connect JSON response. */
public final class ConnectStream implements AutoCloseable {
  private final InputStream body;
  private boolean finished;

  ConnectStream(InputStream body) {
    this.body = body;
  }

  /** Reads the next protoJSON message, or {@code null} after the end-of-stream frame. */
  public Map<String, Object> next() throws IOException {
    if (finished) {
      return null;
    }
    byte[] header = new byte[5];
    readFully(header);
    int flags = header[0] & 0xff;
    long length = ((long) (header[1] & 0xff) << 24)
        | ((long) (header[2] & 0xff) << 16)
        | ((long) (header[3] & 0xff) << 8)
        | (long) (header[4] & 0xff);
    if (length > Integer.MAX_VALUE) {
      throw new IOException("Connect stream frame is too large");
    }
    byte[] payload = new byte[(int) length];
    readFully(payload);
    if ((flags & 0x01) != 0) {
      throw new IOException("compressed Connect stream frames are not supported");
    }
    String text = new String(payload, StandardCharsets.UTF_8);
    Map<String, Object> value = text.isBlank() ? Collections.emptyMap() : Json.parseObject(text);
    if ((flags & 0x02) != 0) {
      finished = true;
      Object error = value.get("error");
      if (error instanceof Map) {
        throw TokulyApiException.fromResponse(200, Collections.emptyMap(), Json.write(error));
      }
      return null;
    }
    return value;
  }

  private void readFully(byte[] output) throws IOException {
    int offset = 0;
    while (offset < output.length) {
      int read = body.read(output, offset, output.length - offset);
      if (read < 0) {
        throw new EOFException("Connect stream ended without an end-of-stream frame");
      }
      offset += read;
    }
  }

  @Override
  public void close() throws IOException {
    finished = true;
    body.close();
  }
}
