"""Verify the new reading/tutor layer did not change the canonical science bank."""
from pathlib import Path
import hashlib,json,re
ROOT=Path(__file__).resolve().parents[1]
def digest(data):return hashlib.sha256(data).hexdigest()
before=json.loads((ROOT/'review/baseline_before_theory.json').read_text())
html=(ROOT/'Exatas_Labs_Questoes_Integradas.html').read_bytes()
unchanged={}
for relative,oldhash in before['files'].items():
    actual=digest((ROOT/relative).read_bytes())
    assert oldhash==actual, 'Canonical file changed: '+relative
    unchanged[relative]=actual
scripts=re.findall(r'<script[^>]*>(.*?)</script>',html.decode(),re.S)
assert len(scripts)==5
assert scripts[0].strip()==(ROOT/'src/tutor_auth_callback.js').read_text().strip(), 'Authentication bootstrap must remain first'
assert digest(scripts[1].encode())==before['script_sha256'][0], 'Original curriculum/science registry changed'
lessons=json.loads((ROOT/'Biblioteca_Teorica_321.json').read_text())['lessons']
assert len(lessons)==321
questions=json.loads((ROOT/'Banco_Questoes_Exatas.json').read_text())['questions']
assert len(questions)==1047
report={'status':'passed','baselineSha256':before['html_sha256'],'outputSha256':digest(html),'unchangedFiles':unchanged,'originalRegistryScriptUnchanged':True,'scriptBlocks':5,'intentionalChanges':'Lab navigation, reading workspace, tutor client, early private authentication callback, reader backup and new theory module. Original model registry, canonical topics, previous authored content and question bank remain byte-identical.','theoryLessons':321,'questions':1047}
(ROOT/'review/reference_preservation_validation.json').write_text(newline='\n',data=json.dumps(report,ensure_ascii=False,indent=2)+'\n')
print(json.dumps(report,ensure_ascii=False,indent=2))
