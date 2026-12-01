package dev.tokuly.sdk;

import java.lang.reflect.Array;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/**
 * A deliberately small JSON reader/writer.
 *
 * <p>The SDK does not depend on a JSON library: Tokuly speaks protoJSON, whose
 * field names are lowerCamelCase, and a client only has to move maps, lists and
 * scalars around. Objects are parsed into {@link LinkedHashMap}, arrays into
 * {@link ArrayList}, integral numbers into {@link Long} and other numbers into
 * {@link Double}.
 */
final class Json {
  private Json() {}

  /** Parses a JSON document. Objects become maps, arrays become lists. */
  static Object parse(String text) {
    Parser parser = new Parser(text);
    Object value = parser.value();
    parser.skipWhitespace();
    if (!parser.atEnd()) {
      throw new IllegalArgumentException("Trailing characters in JSON at offset " + parser.pos);
    }
    return value;
  }

  /** Parses a JSON object, rejecting any other document shape. */
  @SuppressWarnings("unchecked")
  static Map<String, Object> parseObject(String text) {
    Object value = parse(text);
    if (value == null) {
      return new LinkedHashMap<>();
    }
    if (!(value instanceof Map)) {
      throw new IllegalArgumentException("Expected a JSON object, got " + describe(value));
    }
    return (Map<String, Object>) value;
  }

  /** Serializes a JSON-like value (map, iterable, array, string, number, boolean or null). */
  static String write(Object value) {
    StringBuilder out = new StringBuilder();
    writeValue(value, out);
    return out.toString();
  }

  /** Returns a nested object as a map, or an empty map when absent. */
  @SuppressWarnings("unchecked")
  static Map<String, Object> object(Map<String, Object> object, String key) {
    Object value = object.get(key);
    return value instanceof Map ? (Map<String, Object>) value : new LinkedHashMap<>();
  }

  /** Returns a string field, or {@code null} when absent or not a string. */
  static String string(Map<String, Object> object, String key) {
    Object value = object.get(key);
    return value instanceof String ? (String) value : null;
  }

  /** Returns a boolean field, or {@code false} when absent or not a boolean. */
  static boolean bool(Map<String, Object> object, String key) {
    Object value = object.get(key);
    return value instanceof Boolean && (Boolean) value;
  }

  private static void writeValue(Object value, StringBuilder out) {
    if (value == null) {
      out.append("null");
    } else if (value instanceof String) {
      writeString((String) value, out);
    } else if (value instanceof Boolean) {
      out.append(value);
    } else if (value instanceof Double || value instanceof Float) {
      double number = ((Number) value).doubleValue();
      if (Double.isNaN(number) || Double.isInfinite(number)) {
        throw new IllegalArgumentException("JSON does not allow NaN or Infinity");
      }
      out.append(number);
    } else if (value instanceof Number) {
      out.append(value);
    } else if (value instanceof Map) {
      writeObject((Map<?, ?>) value, out);
    } else if (value instanceof Iterable) {
      writeArray((Iterable<?>) value, out);
    } else if (value.getClass().isArray()) {
      writeJavaArray(value, out);
    } else if (value instanceof Character) {
      writeString(value.toString(), out);
    } else {
      throw new IllegalArgumentException(
          "Unsupported JSON value of type " + value.getClass().getName());
    }
  }

  private static void writeObject(Map<?, ?> map, StringBuilder out) {
    out.append('{');
    boolean first = true;
    for (Map.Entry<?, ?> entry : map.entrySet()) {
      if (!(entry.getKey() instanceof String)) {
        throw new IllegalArgumentException("JSON object keys must be strings");
      }
      if (!first) {
        out.append(',');
      }
      first = false;
      writeString((String) entry.getKey(), out);
      out.append(':');
      writeValue(entry.getValue(), out);
    }
    out.append('}');
  }

  private static void writeArray(Iterable<?> values, StringBuilder out) {
    out.append('[');
    boolean first = true;
    for (Object value : values) {
      if (!first) {
        out.append(',');
      }
      first = false;
      writeValue(value, out);
    }
    out.append(']');
  }

  private static void writeJavaArray(Object array, StringBuilder out) {
    out.append('[');
    int length = Array.getLength(array);
    for (int i = 0; i < length; i++) {
      if (i > 0) {
        out.append(',');
      }
      writeValue(Array.get(array, i), out);
    }
    out.append(']');
  }

  private static void writeString(String value, StringBuilder out) {
    out.append('"');
    for (int i = 0; i < value.length(); i++) {
      char c = value.charAt(i);
      switch (c) {
        case '"':
          out.append("\\\"");
          break;
        case '\\':
          out.append("\\\\");
          break;
        case '\b':
          out.append("\\b");
          break;
        case '\f':
          out.append("\\f");
          break;
        case '\n':
          out.append("\\n");
          break;
        case '\r':
          out.append("\\r");
          break;
        case '\t':
          out.append("\\t");
          break;
        default:
          if (c < 0x20 || c == 0x7f) {
            out.append(String.format("\\u%04x", (int) c));
          } else {
            out.append(c);
          }
      }
    }
    out.append('"');
  }

  private static String describe(Object value) {
    return value == null ? "null" : value.getClass().getSimpleName();
  }

  private static final class Parser {
    private static final int MAX_DEPTH = 512;
    private final String text;
    private int pos;
    private int depth;

    Parser(String text) {
      this.text = text;
    }

    boolean atEnd() {
      return pos >= text.length();
    }

    void skipWhitespace() {
      while (pos < text.length()) {
        char c = text.charAt(pos);
        if (c == ' ' || c == '\t' || c == '\n' || c == '\r') {
          pos++;
        } else {
          break;
        }
      }
    }

    Object value() {
      skipWhitespace();
      if (atEnd()) {
        throw error("Unexpected end of JSON");
      }
      char c = text.charAt(pos);
      switch (c) {
        case '{':
          return objectValue();
        case '[':
          return arrayValue();
        case '"':
          return stringValue();
        case 't':
          expect("true");
          return Boolean.TRUE;
        case 'f':
          expect("false");
          return Boolean.FALSE;
        case 'n':
          expect("null");
          return null;
        default:
          return numberValue();
      }
    }

    private Map<String, Object> objectValue() {
      enter();
      Map<String, Object> result = new LinkedHashMap<>();
      pos++; // {
      skipWhitespace();
      if (peek('}')) {
        pos++;
        depth--;
        return result;
      }
      while (true) {
        skipWhitespace();
        if (!peek('"')) {
          throw error("Expected an object key");
        }
        String key = stringValue();
        skipWhitespace();
        expect(':');
        result.put(key, value());
        skipWhitespace();
        if (peek('}')) {
          pos++;
          depth--;
          return result;
        }
        expect(',');
      }
    }

    private List<Object> arrayValue() {
      enter();
      List<Object> result = new ArrayList<>();
      pos++; // [
      skipWhitespace();
      if (peek(']')) {
        pos++;
        depth--;
        return result;
      }
      while (true) {
        result.add(value());
        skipWhitespace();
        if (peek(']')) {
          pos++;
          depth--;
          return result;
        }
        expect(',');
      }
    }

    private String stringValue() {
      expect('"');
      StringBuilder out = new StringBuilder();
      while (true) {
        if (atEnd()) {
          throw error("Unterminated string");
        }
        char c = text.charAt(pos++);
        if (c == '"') {
          return out.toString();
        }
        if (c != '\\') {
          out.append(c);
          continue;
        }
        if (atEnd()) {
          throw error("Unterminated escape");
        }
        char escape = text.charAt(pos++);
        switch (escape) {
          case '"':
          case '\\':
          case '/':
            out.append(escape);
            break;
          case 'b':
            out.append('\b');
            break;
          case 'f':
            out.append('\f');
            break;
          case 'n':
            out.append('\n');
            break;
          case 'r':
            out.append('\r');
            break;
          case 't':
            out.append('\t');
            break;
          case 'u':
            out.append(unicodeEscape());
            break;
          default:
            throw error("Invalid escape \\" + escape);
        }
      }
    }

    private char unicodeEscape() {
      if (pos + 4 > text.length()) {
        throw error("Truncated \\u escape");
      }
      String digits = text.substring(pos, pos + 4);
      pos += 4;
      try {
        return (char) Integer.parseInt(digits, 16);
      } catch (NumberFormatException e) {
        throw error("Invalid \\u escape " + digits);
      }
    }

    private Object numberValue() {
      int start = pos;
      if (peek('-')) {
        pos++;
      }
      while (pos < text.length() && Character.isDigit(text.charAt(pos))) {
        pos++;
      }
      boolean integral = true;
      if (peek('.')) {
        integral = false;
        pos++;
        while (pos < text.length() && Character.isDigit(text.charAt(pos))) {
          pos++;
        }
      }
      if (peek('e') || peek('E')) {
        integral = false;
        pos++;
        if (peek('+') || peek('-')) {
          pos++;
        }
        while (pos < text.length() && Character.isDigit(text.charAt(pos))) {
          pos++;
        }
      }
      if (start == pos) {
        throw error("Unexpected character '" + text.charAt(pos) + "'");
      }
      String literal = text.substring(start, pos);
      try {
        return integral ? (Object) Long.parseLong(literal) : (Object) Double.parseDouble(literal);
      } catch (NumberFormatException e) {
        throw error("Invalid number " + literal);
      }
    }

    private void enter() {
      depth++;
      if (depth > MAX_DEPTH) {
        throw error("JSON nested too deeply");
      }
    }

    private boolean peek(char expected) {
      return pos < text.length() && text.charAt(pos) == expected;
    }

    private void expect(String literal) {
      if (!text.startsWith(literal, pos)) {
        throw error("Expected " + literal);
      }
      pos += literal.length();
    }

    private void expect(char expected) {
      if (!peek(expected)) {
        throw error("Expected '" + expected + "'");
      }
      pos++;
    }

    private IllegalArgumentException error(String message) {
      return new IllegalArgumentException(message + " at offset " + pos);
    }
  }
}
