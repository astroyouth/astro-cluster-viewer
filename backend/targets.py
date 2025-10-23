# backend/targets.py
import json
with open("cluster_list.json") as f:
    CURATED_TARGETS = json.load(f)

