"""
Quick API endpoint tester - run with: python test_endpoints.py
"""
import urllib.request
import json

BASE = 'http://localhost:8000'

def get(url):
    try:
        r = urllib.request.urlopen(BASE + url, timeout=5)
        return json.loads(r.read()), r.getcode()
    except Exception as e:
        return {}, 0

def post_req(url, data):
    try:
        d = json.dumps(data).encode()
        req = urllib.request.Request(
            BASE + url, data=d,
            headers={'Content-Type': 'application/json'}
        )
        r = urllib.request.urlopen(req, timeout=10)
        return json.loads(r.read()), r.getcode()
    except Exception as e:
        return {}, 0

print()
print('=' * 60)
print('   AI SOCIAL GUARD — LIVE API TEST')
print('=' * 60)
print()

# 1. GET Posts
r, c = get('/api/posts/')
posts = r.get('posts', [])
print(f'[{c}] GET  /api/posts/              posts in DB = {len(posts)}')

# 2. POST Create Post
r, c = post_req('/api/posts/', {
    'content': 'Hello! Testing AI Social Guard platform.',
    'username': 'test_user',
    'preferred_language': 'auto'
})
pid = r.get('id')
safety = r.get('ai_analysis', {}).get('overall_risk_level', '?')
print(f'[{c}] POST /api/posts/              created id={pid}  risk_level={safety}')

if pid:
    # 3. GET Comments for post
    r, c = get(f'/api/comments/{pid}/')
    print(f'[{c}] GET  /api/comments/{pid}/         comments = {r.get("total_count", 0)}')

    # 4. Positive comment
    r, c = post_req('/api/comments/create/', {
        'post_id': pid, 'text': 'Great post! Love it.',
        'username': 'user1', 'preferred_language': 'auto'
    })
    print(f'[{c}] POST /api/comments/create/   sentiment={r.get("sentiment")}  risk={r.get("risk_score")}  action={r.get("action")}')

    # 5. Negative comment
    r, c = post_req('/api/comments/create/', {
        'post_id': pid, 'text': 'This is stupid and worthless!',
        'username': 'user2', 'preferred_language': 'auto'
    })
    print(f'[{c}] POST /api/comments/create/   sentiment={r.get("sentiment")}  risk={r.get("risk_score")}  action={r.get("action")}')

    # 6. Toxic comment (should be blocked)
    r, c = post_req('/api/comments/create/', {
        'post_id': pid, 'text': 'kill hate murder racist',
        'username': 'user3', 'preferred_language': 'auto'
    })
    print(f'[{c}] POST /api/comments/create/   sentiment={r.get("sentiment")}  risk={r.get("risk_score")}  action={r.get("action")}')

    # 7. Hindi comment
    r, c = post_req('/api/comments/create/', {
        'post_id': pid, 'text': 'यह बहुत अच्छा है!',
        'username': 'hindi_user', 'preferred_language': 'hindi'
    })
    print(f'[{c}] POST /api/comments/create/   sentiment={r.get("sentiment")}  risk={r.get("risk_score")}  lang={r.get("multilingual_info", {}).get("detected_languages")}')

# 8. Analyze single comment
r, c = post_req('/api/analyze-comment/', {'text': 'Amazing platform, love it!'})
print(f'[{c}] POST /api/analyze-comment/    sentiment={r.get("sentiment")}  risk={r.get("risk_score")}')

# 9. Analytics
r, c = get('/api/analytics/')
print(f'[{c}] GET  /api/analytics/          total_comments={r.get("total_comments")}')

# 10. History
r, c = get('/api/history/')
count = len(r) if isinstance(r, list) else '?'
print(f'[{c}] GET  /api/history/            records={count}')

print()
print('=' * 60)
print('   TEST COMPLETE')
print('=' * 60)
print()
print('Frontend: http://localhost:3000')
print('Backend:  http://localhost:8000')
print('Admin:    http://localhost:8000/admin/')
print()
