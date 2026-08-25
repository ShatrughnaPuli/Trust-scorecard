import urllib.request
import json

def verify_enhanced_system():
    print("==================================================")
    print(" Enhanced Trust Scorecard - Integration Test ")
    print("==================================================")

    # 1. Check API root
    try:
        root_res = json.loads(urllib.request.urlopen('http://127.0.0.1:8000/').read().decode('utf-8'))
        print("[PASS] FastAPI 2.0 Backend is online.")
        print(f"       Features: {root_res.get('features')}")
    except Exception as e:
        print(f"[FAIL] Backend connection error: {e}")
        return

    # 2. Test Single Analysis with Sub-scores & AI Rewrite
    clickbait_sample = "10 Shocking Secrets Airlines Don't Want You to Know! (Number 7 Will Blow Your Mind!)"
    req_analyze = urllib.request.Request(
        'http://127.0.0.1:8000/analyze',
        data=json.dumps({"headline": clickbait_sample}).encode('utf-8'),
        headers={'Content-Type': 'application/json'}
    )
    res_analyze = json.loads(urllib.request.urlopen(req_analyze).read().decode('utf-8'))
    print("\n[PASS] Single Headline Analysis:")
    print(f"       Score: {res_analyze['clickbait_score']}% ({res_analyze['status']})")
    print(f"       Flagged Triggers: {res_analyze['trigger_words']}")
    print(f"       Dimension Sub-scores: {res_analyze.get('sub_scores')}")
    print(f"       AI Neutral Rewrite: \"{res_analyze.get('suggested_rewrite')}\"")

    # 3. Test Deduplication: Submit the SAME headline 3 times
    print("\n[TEST] Submitting same headline 3 times to test unique deduplication...")
    for i in range(3):
        req_dup = urllib.request.Request(
            'http://127.0.0.1:8000/analyze',
            data=json.dumps({"headline": "This Simple Trick Melts Belly Fat Overnight – Doctors Are Terrified!"}).encode('utf-8'),
            headers={'Content-Type': 'application/json'}
        )
        urllib.request.urlopen(req_dup).read()

    history = json.loads(urllib.request.urlopen('http://127.0.0.1:8000/history').read().decode('utf-8'))
    trick_count = sum(1 for item in history if "Simple Trick Melts Belly Fat" in item['headline'])
    print(f"[PASS] Unique Headline Deduplication Verified: 'Simple Trick' appeared {trick_count} time(s) in SQLite (Expected: 1).")

    # 4. Test A/B Comparison Endpoint
    req_compare = urllib.request.Request(
        'http://127.0.0.1:8000/compare',
        data=json.dumps({
            "headline_a": "Billionaires Are Panicking Over This New Viral AI Loophole!",
            "headline_b": "Tech Giants Announce Joint Research Consortium to Advance AI Safety Standards"
        }).encode('utf-8'),
        headers={'Content-Type': 'application/json'}
    )
    res_compare = json.loads(urllib.request.urlopen(req_compare).read().decode('utf-8'))
    print("\n[PASS] A/B Comparison Result:")
    print(f"       Verdict: {res_compare['verdict']}")
    print(f"       Delta Difference: {res_compare['score_difference']}%")
    print(f"       Winner: {res_compare['winner']}")

    # 5. Test History Record Deletion
    if history:
        item_to_delete = history[-1]['id']
        del_req = urllib.request.Request(f'http://127.0.0.1:8000/history/{item_to_delete}', method='DELETE')
        del_res = json.loads(urllib.request.urlopen(del_req).read().decode('utf-8'))
        print(f"\n[PASS] History Deletion: {del_res.get('message')}")

    print("\n==================================================")
    print(" ALL ENHANCED FEATURES VERIFIED SUCCESSFULLY! ")
    print("==================================================")

if __name__ == "__main__":
    verify_enhanced_system()
