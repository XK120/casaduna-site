#!/usr/bin/env python3
"""Reads the public (free/busy only) Casa Duna calendar and writes data/availability.json.

Only booked nights are saved. Event names never reach the website: in free/busy mode Google
doesn't publish them, and this script ignores every field except the dates.

Run:  python3 src/fetch_availability.py
"""
import json, pathlib, re, sys, urllib.request, urllib.parse
from datetime import date, datetime, timedelta, timezone
from zoneinfo import ZoneInfo

CALENDAR_ID = 'fn6env2a99t8oq7354bmem1jug@group.calendar.google.com'
LOCAL_TZ = ZoneInfo('America/Mazatlan')   # Baja California Sur
MONTHS_AHEAD = 18

# Seasonal closure, shown as "Closed" on the calendar (month, day), inclusive.
CLOSED_FROM = (8, 15)
CLOSED_TO = (10, 15)

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / 'data' / 'availability.json'
URL = ('https://calendar.google.com/calendar/ical/'
       + urllib.parse.quote(CALENDAR_ID) + '/public/basic.ics')


def unfold(text):
    return re.sub(r'\r?\n[ \t]', '', text).splitlines()


def parse_dt(prop, value):
    """Returns a local date for an ICS DTSTART/DTEND value."""
    params = dict(p.split('=', 1) for p in prop.split(';')[1:] if '=' in p)
    value = value.strip()
    if params.get('VALUE') == 'DATE' or re.fullmatch(r'\d{8}', value):
        return date(int(value[:4]), int(value[4:6]), int(value[6:8])), True
    dt = datetime.strptime(value.rstrip('Z')[:15], '%Y%m%dT%H%M%S')
    if value.endswith('Z'):
        dt = dt.replace(tzinfo=timezone.utc)
    elif 'TZID' in params:
        try:
            dt = dt.replace(tzinfo=ZoneInfo(params['TZID']))
        except Exception:
            dt = dt.replace(tzinfo=LOCAL_TZ)
    else:
        dt = dt.replace(tzinfo=LOCAL_TZ)
    return dt.astimezone(LOCAL_TZ).date(), False


def booked_nights(ics_text, today):
    nights = set()
    horizon = today + timedelta(days=31 * MONTHS_AHEAD)
    event = None
    for line in unfold(ics_text):
        if line == 'BEGIN:VEVENT':
            event = {}
        elif line == 'END:VEVENT' and event is not None:
            if event.get('TRANSP') == 'TRANSPARENT' or event.get('STATUS') == 'CANCELLED':
                event = None
                continue
            if 'DTSTART' not in event:
                event = None
                continue
            start, _ = parse_dt(*event['DTSTART'])
            end = parse_dt(*event['DTEND'])[0] if 'DTEND' in event else start + timedelta(days=1)
            if end <= start:
                end = start + timedelta(days=1)
            d = start
            while d < end:
                if today - timedelta(days=1) <= d <= horizon:
                    nights.add(d)
                d += timedelta(days=1)
            event = None
        elif event is not None and ':' in line:
            prop, value = line.split(':', 1)
            name = prop.split(';', 1)[0].upper()
            if name in ('DTSTART', 'DTEND'):
                event[name] = (prop, value)
            elif name in ('TRANSP', 'STATUS'):
                event[name] = value.strip().upper()
    return nights


def main():
    today = datetime.now(LOCAL_TZ).date()
    try:
        req = urllib.request.Request(URL, headers={'User-Agent': 'casaduna-site'})
        with urllib.request.urlopen(req, timeout=30) as r:
            ics = r.read().decode('utf-8', 'replace')
        if 'BEGIN:VCALENDAR' not in ics:
            raise ValueError('not a calendar feed')
    except Exception as e:  # keep the last good file rather than breaking the site
        print(f'Could not fetch calendar ({e}); keeping existing availability.json', file=sys.stderr)
        return 0
    nights = booked_nights(ics, today)
    data = {
        'updated': datetime.now(timezone.utc).isoformat(timespec='minutes'),
        'today': today.isoformat(),
        'months_ahead': MONTHS_AHEAD,
        'closed': {'from': list(CLOSED_FROM), 'to': list(CLOSED_TO)},
        'booked': sorted(d.isoformat() for d in nights),
    }
    OUT.parent.mkdir(exist_ok=True)
    OUT.write_text(json.dumps(data, indent=1) + '\n')
    print(f'{len(nights)} booked nights written to {OUT.relative_to(ROOT)}')
    return 0


if __name__ == '__main__':
    sys.exit(main())
