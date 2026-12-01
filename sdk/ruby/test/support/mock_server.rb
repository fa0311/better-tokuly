# frozen_string_literal: true

require "socket"

# A tiny HTTP/1.1 server for tests. It listens on loopback only and answers
# one request per connection with whatever the handler returns.
class MockServer
  Request = Struct.new(:method, :path, :headers, :body, keyword_init: true)

  attr_reader :requests

  def initialize(&handler)
    @handler = handler || lambda do |_request|
      [200, { "content-type" => "application/json" }, "{}"]
    end
    @requests = []
    @server = TCPServer.new("127.0.0.1", 0)
    @port = @server.addr[1]
    @thread = Thread.new { serve }
  end

  def url
    "http://127.0.0.1:#{@port}"
  end

  def stop
    @server.close
    @thread.join(1)
  rescue IOError, Errno::EBADF
    # already stopped
  ensure
    @thread.kill if @thread&.alive?
  end

  private

  def serve
    loop do
      socket = @server.accept
      begin
        request = read_request(socket)
        @requests << request
        status, headers, body = @handler.call(request)
        write_response(socket, status, headers || {}, body.to_s)
      ensure
        socket.close
      end
    end
  rescue IOError, Errno::EBADF, Errno::ECONNABORTED
    # server closed by #stop
  end

  def read_request(socket)
    request_line = socket.gets
    raise EOFError if request_line.nil?

    http_method, path, = request_line.split(" ")
    headers = {}
    while (line = socket.gets)
      line = line.chomp
      break if line.empty?

      name, value = line.split(":", 2)
      headers[name.downcase] = value.to_s.strip
    end

    length = headers.fetch("content-length", "0").to_i
    body = length.positive? ? socket.read(length) : ""
    Request.new(method: http_method, path: path, headers: headers, body: body)
  end

  def write_response(socket, status, headers, body)
    reason = {
      200 => "OK",
      400 => "Bad Request",
      401 => "Unauthorized",
      404 => "Not Found",
      409 => "Conflict",
      429 => "Too Many Requests",
      500 => "Internal Server Error",
      502 => "Bad Gateway"
    }.fetch(status, "Response")

    lines = [
      "HTTP/1.1 #{status} #{reason}",
      "connection: close",
      "content-length: #{body.bytesize}"
    ]
    headers.each { |name, value| lines << "#{name}: #{value}" }
    socket.write("#{lines.join("\r\n")}\r\n\r\n#{body}")
    socket.flush
  end
end
