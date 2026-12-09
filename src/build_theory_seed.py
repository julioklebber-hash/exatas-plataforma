"""Deterministic SQL import of authored content, never the source PDFs."""
from pathlib import Path
import json, hashlib

ROOT=Path(__file__).resolve().parents[1]
book=json.loads((ROOT/'Biblioteca_Teorica_321.json').read_text())
knowledge=json.loads((ROOT/'Base_Conhecimento_Tutor.json').read_text())
assert book['corpusHash']==knowledge['corpusHash']
def q(value):
    return "'"+str(value).replace("'","''")+"'"
def j(value):
    return q(json.dumps(value,ensure_ascii=False,separators=(',',':')))+'::jsonb'
lines=['-- Generated from the authored theory JSON. Contains no source PDF text dump.','begin;']
for lesson in book['lessons']:
    lines.append('insert into public.lab_theory_topics(topic_id,subject,title,version,content_hash,corpus_hash,body,published) values ('+', '.join([q(lesson['topicId']),q(lesson['subject']),q(lesson['topicTitle']),'1',q(lesson['contentHash']),q(book['corpusHash']),j(lesson),'true'])+') on conflict (topic_id) do update set subject=excluded.subject,title=excluded.title,version=excluded.version,content_hash=excluded.content_hash,corpus_hash=excluded.corpus_hash,body=excluded.body,published=excluded.published,updated_at=now();')
# Replace only the chunks belonging to these canonical lessons, inside one transaction.
lines.append('delete from public.lab_theory_chunks where topic_id in ('+','.join(q(l['topicId']) for l in book['lessons'])+');')
for c in knowledge['chunks']:
    lines.append('insert into public.lab_theory_chunks(chunk_id,topic_id,section_id,heading,body,position,sources,content_hash) values ('+', '.join([q(c['id']),q(c['topicId']),q(c['sectionId']),q(c['heading']),q(c['body']),str(c['position']),j(c['sources']),q(c['contentHash'])])+');')
lines.append('commit;')
out=ROOT/'supabase/seed.sql';out.write_text(newline='\n',data='\n'.join(lines)+'\n')
report={'status':'generated','lessons':len(book['lessons']),'chunks':len(knowledge['chunks']),'corpusHash':book['corpusHash'],'seedSha256':hashlib.sha256(out.read_bytes()).hexdigest(),'bytes':out.stat().st_size}
(ROOT/'review/theory_seed_manifest.json').write_text(newline='\n',data=json.dumps(report,ensure_ascii=False,indent=2)+'\n')
print(json.dumps(report,ensure_ascii=False,indent=2))
