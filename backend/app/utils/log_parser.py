"""
Parses raw .txt / .log / .csv log files into structured LogEntry-ready dicts.

Supports a common, flexible log line shape:
    2026-07-31 10:15:32 [ERROR] payment-service (db.connector) - Connection
    timeout to primary DB. request_id=req-8891 error_code=DB_TIMEOUT ip=10.2.3.4

Any field that can't be found is left as None; the raw line is always kept
so nothing is silently dropped.
"""
import csv
import io
import re
from datetime import datetime
from typing import Optional, List, Dict, Any

TIMESTAMP_PATTERNS = [
    (re.compile(r"(\d{4}-\d{2}-\d{2}[ T]\d{2}:\d{2}:\d{2})"), "%Y-%m-%d %H:%M:%S"),
    (re.compile(r"(\d{2}/\d{2}/\d{4} \d{2}:\d{2}:\d{2})"), "%d/%m/%Y %H:%M:%S"),
    (re.compile(r"(\d{2}-\d{2}-\d{4} \d{2}:\d{2}:\d{2})"), "%d-%m-%Y %H:%M:%S"),
]

LEVEL_PATTERN = re.compile(r"\b(DEBUG|INFO|WARN(?:ING)?|ERROR|CRITICAL|FATAL)\b", re.IGNORECASE)
IP_PATTERN = re.compile(r"\b(\d{1,3}(?:\.\d{1,3}){3})\b")
REQUEST_ID_PATTERN = re.compile(r"(?:request[_-]?id|req[_-]?id|correlation[_-]?id)[=:]\s*([\w-]+)", re.IGNORECASE)
ERROR_CODE_PATTERN = re.compile(r"(?:error[_-]?code|err[_-]?code)[=:]\s*([\w-]+)", re.IGNORECASE)
SERVICE_MODULE_PATTERN = re.compile(r"\[?([\w.-]+-service|[\w.-]+Service)\]?\s*\(?([\w.]+)?\)?")

LEVEL_NORMALIZE = {
    "WARN": "WARNING",
    "FATAL": "CRITICAL",
}


def _extract_timestamp(line: str) -> Optional[datetime]:
    for pattern, fmt in TIMESTAMP_PATTERNS:
        match = pattern.search(line)
        if match:
            try:
                return datetime.strptime(match.group(1), fmt)
            except ValueError:
                continue
    return None


def _extract_level(line: str) -> str:
    match = LEVEL_PATTERN.search(line)
    if not match:
        return "INFO"
    level = match.group(1).upper()
    return LEVEL_NORMALIZE.get(level, level)


def _extract_service_module(line: str):
    match = SERVICE_MODULE_PATTERN.search(line)
    if match:
        return match.group(1), match.group(2)
    return None, None


def parse_line(raw_line: str) -> Dict[str, Any]:
    line = raw_line.strip()
    service, module = _extract_service_module(line)
    ip_match = IP_PATTERN.search(line)
    req_match = REQUEST_ID_PATTERN.search(line)
    err_match = ERROR_CODE_PATTERN.search(line)

    return {
        "timestamp": _extract_timestamp(line),
        "level": _extract_level(line),
        "service": service,
        "module": module,
        "message": line,
        "ip_address": ip_match.group(1) if ip_match else None,
        "request_id": req_match.group(1) if req_match else None,
        "error_code": err_match.group(1) if err_match else None,
        "raw_line": raw_line,
    }


def parse_csv(content: str) -> List[Dict[str, Any]]:
    """
    Expects columns roughly matching: timestamp, level, service, module,
    message, ip_address, request_id, error_code. Missing columns are fine.
    """
    reader = csv.DictReader(io.StringIO(content))
    results = []
    for row in reader:
        normalized = {k.strip().lower(): v for k, v in row.items() if k}
        ts_raw = normalized.get("timestamp") or normalized.get("time")
        timestamp = None
        if ts_raw:
            for pattern, fmt in TIMESTAMP_PATTERNS:
                if pattern.search(ts_raw):
                    try:
                        timestamp = datetime.strptime(pattern.search(ts_raw).group(1), fmt)
                    except ValueError:
                        pass
                    break
        level = (normalized.get("level") or "INFO").upper()
        level = LEVEL_NORMALIZE.get(level, level)

        results.append({
            "timestamp": timestamp,
            "level": level if level in {"DEBUG", "INFO", "WARNING", "ERROR", "CRITICAL"} else "INFO",
            "service": normalized.get("service"),
            "module": normalized.get("module"),
            "message": normalized.get("message") or str(row),
            "ip_address": normalized.get("ip_address") or normalized.get("ip"),
            "request_id": normalized.get("request_id"),
            "error_code": normalized.get("error_code"),
            "raw_line": str(row),
        })
    return results


def parse_log_file(filename: str, content: str) -> List[Dict[str, Any]]:
    """Entry point: routes to the right parser based on file extension."""
    if filename.lower().endswith(".csv"):
        return parse_csv(content)

    entries = []
    for line in content.splitlines():
        if not line.strip():
            continue
        entries.append(parse_line(line))
    return entries
