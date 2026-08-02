from app.utils.log_parser import parse_line, parse_log_file


def test_parse_line_extracts_level_and_service():
    line = "2026-07-31 10:15:32 [ERROR] payment-service (db.connector) - Connection timeout request_id=req-1 error_code=DB_TIMEOUT ip=10.2.3.4"
    result = parse_line(line)
    assert result["level"] == "ERROR"
    assert result["ip_address"] == "10.2.3.4"
    assert result["request_id"] == "req-1"
    assert result["error_code"] == "DB_TIMEOUT"


def test_parse_log_file_skips_blank_lines():
    content = "2026-07-31 10:15:32 [INFO] auth-service - startup complete\n\n2026-07-31 10:16:00 [WARNING] auth-service - slow response"
    entries = parse_log_file("server.log", content)
    assert len(entries) == 2
