import test from 'node:test';
import assert from 'node:assert/strict';
import { buildApiMap, renderMarkdown, assertNoSecrets, classifyEndpoint } from '../scripts/api-map.mjs';

function entry({ method = 'GET', url, referer, queryString = [], postData, body, contentType = 'application/json', headers = [], mime = 'application/json' }) {
  const requestHeaders = [...headers];
  if (referer) requestHeaders.push({ name: 'Referer', value: referer });
  return {
    request: {
      method,
      url,
      headers: requestHeaders,
      queryString,
      ...(postData ? { postData } : {})
    },
    response: {
      status: 200,
      headers: [],
      content: {
        mimeType: mime,
        encoding: 'utf8',
        text: typeof body === 'string' ? body : JSON.stringify(body)
      }
    }
  };
}

function fixtureHar() {
  return {
    log: {
      entries: [
        entry({
          url: 'https://sendeltastudent.schoolis.cn/api/LearningTask/GetList?semesterId=SECRETSEM-12345&pageIndex=1',
          referer: 'https://sendeltastudent.schoolis.cn/Home#!/task/list',
          headers: [
            { name: 'Cookie', value: 'session=COOKIESECRETVALUE12345' },
            { name: 'Authorization', value: 'Bearer AUTHTOKENVALUE12345' }
          ],
          body: {
            state: 0,
            msg: 'ok',
            data: {
              list: [{ id: 101, name: '张三', subjectName: '数学', endTime: '2026-08-01' }],
              totalCount: '1'
            }
          }
        }),
        entry({
          method: 'POST',
          url: 'https://sendeltastudent.schoolis.cn/api/LearningTask/Save',
          postData: {
            mimeType: 'application/json',
            text: JSON.stringify({ learningTaskId: 101, remark: '我的私密答案', learningTaskStudentDocuments: [{ name: 'secret.pdf', url: 'https://example.invalid/private' }] })
          },
          body: { state: 0, data: true }
        }),
        entry({
          url: 'https://sendeltastudent.schoolis.cn/api/Schedule/ListScheduleByParent?beginTime=2026-08-01',
          body: { state: 0, data: [{ id: 1, courseName: '数学', teacherName: '李老师' }] }
        }),
        entry({
          url: 'https://cdn.schoolis.cn/sis/app.bundle.js',
          mime: 'application/javascript',
          contentType: 'application/javascript',
          body: "var api='/api/NewModule/GetHidden?x=1';var route='#!/attendance/list';"
        }),
        entry({
          method: 'POST',
          url: 'https://sendeltastudent.schoolis.cn/v2/clouddisk/StudentShare/SharedToMePagedList',
          referer: 'https://sendeltastudent.schoolis.cn/newstu/disk/share-with-me/all',
          postData: { mimeType: 'application/json', text: JSON.stringify({ pageIndex: 1, pageSize: 10 }) },
          body: { state: 0, data: { list: [{ name: '张三', size: 12 }], totalCount: 1 } }
        }),
        entry({
          method: 'POST',
          url: 'https://sendeltastaff.schoolis.cn/v2/questionnaire/MobileQuestionaire/ListForStudent',
          referer: 'https://sendeltastaff.schoolis.cn/Questionnaire/StudentQuestionnaire',
          postData: { mimeType: 'application/json', text: JSON.stringify({ page: 1, schoolId: 1 }) },
          body: { state: 0, data: { totalCount: 0, list: [] } }
        }),
        entry({
          url: 'https://hm.baidu.com/tracker.js',
          mime: 'application/javascript',
          body: "var api='/api/ShouldNotAppear/GetThing';"
        })
      ]
    }
  };
}

test('endpoint classification separates reads, writes and unknown verbs', () => {
  assert.equal(classifyEndpoint('GET', '/api/School/GetSchoolSemesters'), 'read');
  assert.equal(classifyEndpoint('POST', '/api/MemberShip/GetCurrentStudentInfo'), 'read');
  assert.equal(classifyEndpoint('POST', '/api/LearningTask/Save'), 'write');
  assert.equal(classifyEndpoint('GET', '/api/LearningTask/ContinueAnswerForLearningtask'), 'write');
  assert.equal(classifyEndpoint('POST', '/api/LearningTask/UploadDocument'), 'write');
  assert.equal(classifyEndpoint('GET', '/api/DynamicScore/GetStuSemesterDynamicScore'), 'read');
  assert.equal(classifyEndpoint('GET', '/api/DynamicScore/ListGpaSettings'), 'read');
  assert.equal(classifyEndpoint('GET', '/api/MemberShip/GetContactByStuLoginName'), 'read');
  assert.equal(classifyEndpoint('POST', '/v2/clouddisk/StudentShare/SharedToMePagedList'), 'read');
  assert.equal(classifyEndpoint('POST', '/v2/basic/Semester/GetSchoolNowOrNearestSemester'), 'read');
  assert.equal(classifyEndpoint('POST', '/api/Mystery/DoThing'), 'unknown');
});

test('map extracts structure without values or secrets', () => {
  const map = buildApiMap([fixtureHar()], ['test.har'], ['#!/manual/list']);
  const jsonText = JSON.stringify(map);
  const markdown = renderMarkdown(map);
  for (const text of [jsonText, markdown]) {
    for (const forbidden of [
      'COOKIESECRETVALUE12345', 'AUTHTOKENVALUE12345', 'SECRETSEM-12345',
      '张三', '我的私密答案', 'secret.pdf', 'example.invalid', 'ShouldNotAppear', 'hm.baidu.com',
      'https://', 'http://'
    ]) {
      assert.equal(text.includes(forbidden), false, `leaked: ${forbidden}`);
    }
  }
  const getList = map.endpoints.find(item => item.path === '/api/LearningTask/GetList');
  assert.ok(getList);
  assert.equal(getList.classification, 'read');
  assert.equal(getList.methods[0].classification, 'read');
  assert.deepEqual(getList.methods[0].queryParams, ['pageIndex', 'semesterId']);
  assert.deepEqual(getList.methods[0].hosts, ['sendeltastudent.schoolis.cn']);
  assert.deepEqual(getList.methods[0].responseKeys, ['data', 'msg', 'state']);
  assert.ok(getList.methods[0].dataOutlines[0].fields.list.itemKeys.includes('subjectName'));
  const save = map.endpoints.find(item => item.path === '/api/LearningTask/Save');
  assert.equal(save.classification, 'write');
  assert.deepEqual(save.methods[0].bodyFields, ['learningTaskId', 'learningTaskStudentDocuments', 'remark']);
  assert.equal(map.endpoints.some(item => item.path.includes('ShouldNotAppear')), false);
  assert.ok(map.discovered.apis.some(item => item.path === '/api/NewModule/GetHidden' && item.classificationHint === 'read'));
  assert.ok(map.routes.some(item => item.route === '#!/task/list'));
  assert.ok(map.routes.some(item => item.route === '#!/manual/list'));
  const diskRoute = map.routes.find(item => item.route === '/newstu/disk/share-with-me/all');
  assert.ok(diskRoute && diskRoute.endpoints.includes('POST /v2/clouddisk/StudentShare/SharedToMePagedList'));
  const v2 = map.endpoints.find(item => item.path === '/v2/clouddisk/StudentShare/SharedToMePagedList');
  assert.ok(v2 && v2.classification === 'read');
  assert.deepEqual(v2.methods[0].bodyFields, ['pageIndex', 'pageSize']);
  const questionnaire = map.endpoints.find(item => item.path === '/v2/questionnaire/MobileQuestionaire/ListForStudent');
  assert.ok(questionnaire && questionnaire.methods[0].hosts[0] === 'sendeltastaff.schoolis.cn');
  const questionRoute = map.routes.find(item => item.route === '/Questionnaire/StudentQuestionnaire');
  assert.ok(questionRoute && questionRoute.endpoints.includes('POST /v2/questionnaire/MobileQuestionaire/ListForStudent'));
  assert.ok(map.discovered.routes.some(item => item.route === '#!/attendance/list'));
  assert.ok(markdown.includes('# 校宝接口地图（脱敏）'));
});

test('canary refuses output containing a collected secret', () => {
  const map = { generatedAt: 'x', sources: ['a'], summary: {}, routes: [], endpoints: [], discovered: { apis: [], routes: [] }, limitations: [] };
  assert.throws(() => assertNoSecrets({ ...map, sources: ['COOKIESECRETVALUE12345'] }, ['COOKIESECRETVALUE12345']), /Canary failed/);
  assert.throws(() => assertNoSecrets({ ...map, sources: ['https://sendeltastudent.schoolis.cn'] }, []), /Canary failed/);
  assert.doesNotThrow(() => assertNoSecrets(map, ['COOKIESECRETVALUE12345']));
});
