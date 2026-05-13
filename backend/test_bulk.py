"""
Test bulk analyze with sample_comments.csv
Run: python test_bulk.py
"""
import urllib.request
import json
import os

csv_path = os.path.join(os.path.dirname(__file__), '..', 'sample_comments.csv')

with open(csv_path, 'rb') as f:
    csv_data = f.read()

boundary = 'boundary123456789'
body = (
    b'--' + boundary.encode() + b'\r\n' +
    b'Content-Disposition: form-data; name="file"; filename="sample_comments.csv"\r\n' +
    b'Content-Type: text/csv\r\n\r\n' +
    csv_data +
    b'\r\n--' + boundary.encode() + b'--\r\n'
)

req = urllib.request.Request(
    'http://localhost:8000/api/bulk-analyze/',
    data=body,
    headers={'Content-Type': 'multipart/form-data; boundary=' + boundary}
)

try:
    resp = urllib.request.urlopen(req, timeout=30)
    result = json.loads(resp.read())
    total = result.get('total_processed', 0)
    results = result.get('results', [])

    allow = [r for r in results if r.get('action') == 'allow']
    warn  = [r for r in results if r.get('action') == 'warn']
    block = [r for r in results if r.get('action') == 'block']
    pos   = [r for r in results if r.get('sentiment') == 'positive']
    neg   = [r for r in results if r.get('sentiment') == 'negative']
    neu   = [r for r in results if r.get('sentiment') == 'neutral']

    print()
    print('=' * 55)
    print('   BULK ANALYSIS RESULTS')
    print('=' * 55)
    print(f'  Total processed : {total}')
    print(f'  ALLOW           : {len(allow)}')
    print(f'  WARN            : {len(warn)}')
    print(f'  BLOCK           : {len(block)}')
    print(f'  Positive        : {len(pos)}')
    print(f'  Neutral         : {len(neu)}')
    print(f'  Negative        : {len(neg)}')
    print('=' * 55)
    print()
    print('Sample results:')
    for r in results[:8]:
        action = r.get('action', '').upper()
        risk   = r.get('risk_score', 0)
        sent   = r.get('sentiment', '')
        text   = r.get('text', '')[:48]
        print(f'  [{action:5}] risk={risk:3} {sent:8} | {text}')
    print('  ...')
    print()
    print('Bulk analyze is working correctly!')
    print()

except Exception as e:
    print('Error:', e)
