# 校宝接口地图（脱敏）

> 生成时间：2026-12-15T01:50:21.236Z

> 本文件只记录结构信息：接口路径、方法、参数名、字段名与类型。**不包含** Cookie、Authorization、令牌、查询值、响应值、学生信息、答案、成绩或附件地址。

## 概览

- 输入 HAR：ALL-plus.har、ALL.har、GPAs.har、homeworkUpload.har、homeworklist.har、schedules.har、upload.har
- 已观察接口：44（其中写入 4，未知 5）
- 有请求记录的路由：13
- 静态发现但未观察到的接口：419
- 静态发现但未观察到的路由：2

## 路由与接口

| 路由 | 接口（方法） |
|---|---|
| `/Home` | — |
| `/newstu/assessment/list` | `GET /api/MemberShip/GetCurrentOrgConfigByOrg`<br>`GET /api/MemberShip/GetCurrentStudentInfo`<br>`GET /api/School/GetSchoolSemesters`<br>`GET /api/StudyAbroad/GetStudentPromotionIdByStudentId`<br>`POST /v2/basic/CareerAssessment/MyAssessments` |
| `/newstu/attendance/class` | `GET /api/Attendance/GetAttendanceStatistic`<br>`GET /api/Attendance/GetOpenOcpSchools`<br>`GET /api/Attendance/GetSubjectAttendanceDetail`<br>`GET /api/Attendance/GetSubjectAttendanceStatistic`<br>`GET /api/Attendance/IsEnableDinner`<br>`GET /api/MemberShip/GetCurrentOrgConfigByOrg`<br>`GET /api/MemberShip/GetCurrentStudentInfo`<br>`GET /api/School/GetSchoolSemesters`<br>`GET /api/StudyAbroad/GetStudentPromotionIdByStudentId`<br>`POST /api/Attendance/GetCurrentSchoolYearTime`<br>`POST /v2/basic/Semester/GetSchoolNowOrNearestSemester` |
| `/newstu/disk/cloud-disk/all` | `POST /v2/clouddisk/Folder/Page`<br>`POST /v2/clouddisk/Folder/StudentFolder` |
| `/newstu/disk/cloud-disk/document` | `POST /v2/clouddisk/File/Page`<br>`POST /v2/clouddisk/Folder/Page` |
| `/newstu/disk/cloud-disk/image` | `POST /v2/clouddisk/File/Page` |
| `/newstu/disk/share-with-me/all` | `GET /api/MemberShip/GetCurrentOrgConfigByOrg`<br>`GET /api/MemberShip/GetCurrentStudentInfo`<br>`GET /api/School/GetSchoolSemesters`<br>`GET /api/StudyAbroad/GetStudentPromotionIdByStudentId`<br>`GET /v2/clouddisk/Share/ListSharedToMeTeachers`<br>`POST /v2/clouddisk/StudentShare/SharedToMePagedList` |
| `/Questionnaire/StudentQuestionnaire` | `GET /api/MemberShip/GetCurrentOrgConfigByOrg`<br>`GET /api/MemberShip/GetCurrentUser`<br>`POST /v2/questionnaire/MobileQuestionaire/BeingEvaluatorResultForStudent`<br>`POST /v2/questionnaire/MobileQuestionaire/ListForStudent`<br>`POST /v2/questionnaire/MobileQuestionaire/ListStatisticsForStudent`<br>`POST /v2/questionnaire/Questionnaire/Detail` |
| `#!/attendance` | — |
| `#!/exam/list` | — |
| `#!/realtime/list` | — |
| `#!/schedule` | — |
| `#!/task/list` | — |

## 接口清单

### `/api/Attendance/GetAttendanceStatistic`

- 总分类：**read**
- GET（read，观察 2 次）
  - 主机：`sendeltastudent.schoolis.cn`
  - 查询参数名：`AttendanceType`、`BeginTime`、`EndTime`
  - 请求体字段名：—
  - 响应顶层字段：`data`、`msg`、`msgCN`、`msgEN`、`state`
  - data 结构：object{totalCount, sataeCountList, attendanceRate, includeLateInAttendance, includeEarlyInAttendance} fields: totalCount: number; sataeCountList: array<object{attendanceState, count}>; attendanceRate: number; includeLateInAttendance: boolean; includeEarlyInAttendance: boolean

### `/api/Attendance/GetCurrentSchoolYearTime`

- 总分类：**read**
- POST（read，观察 2 次）
  - 主机：`sendeltastudent.schoolis.cn`
  - 查询参数名：—
  - 请求体字段名：—
  - 响应顶层字段：`data`、`msg`、`msgCN`、`msgEN`、`state`
  - data 结构：object{startTime, endTime} fields: startTime: string; endTime: string

### `/api/Attendance/GetOpenOcpSchools`

- 总分类：**read**
- GET（read，观察 2 次）
  - 主机：`sendeltastudent.schoolis.cn`
  - 查询参数名：—
  - 请求体字段名：—
  - 响应顶层字段：`data`、`msg`、`msgCN`、`msgEN`、`state`
  - data 结构：array<empty>

### `/api/Attendance/GetSubjectAttendanceDetail`

- 总分类：**read**
- GET（read，观察 8 次）
  - 主机：`sendeltastudent.schoolis.cn`
  - 查询参数名：`AttendanceState`、`BeginTime`、`EndTime`、`Page.PageIndex`、`Page.PageSize`、`SubjectId`
  - 请求体字段名：—
  - 响应顶层字段：`data`、`msg`、`msgCN`、`msgEN`、`state`
  - data 结构：object{totalCount, currentIndex, itemCount, list} fields: totalCount: number; currentIndex: number; itemCount: number; list: array<object{beginTime, endTime, attendanceTime, beginAt, endAt, subjectId, subjectName, subjectEName, attendanceState, isExcused}>；object{totalCount, currentIndex, itemCount, list} fields: totalCount: number; currentIndex: number; itemCount: number; list: array<empty>

### `/api/Attendance/GetSubjectAttendanceStatistic`

- 总分类：**read**
- GET（read，观察 2 次）
  - 主机：`sendeltastudent.schoolis.cn`
  - 查询参数名：`BeginTime`、`EndTime`
  - 请求体字段名：—
  - 响应顶层字段：`data`、`msg`、`msgCN`、`msgEN`、`state`
  - data 结构：array<object{subjectId, subjectName, subjectEName, normalCount, lateCount, earlyLeaveCount, absentCount}>

### `/api/Attendance/IsEnableDinner`

- 总分类：**read**
- GET（read，观察 2 次）
  - 主机：`sendeltastudent.schoolis.cn`
  - 查询参数名：—
  - 请求体字段名：—
  - 响应顶层字段：`data`、`msg`、`msgCN`、`msgEN`、`state`
  - data 结构：boolean

### `/api/DynamicScore/GetGpa`

- 总分类：**read**
- GET（read，观察 3 次）
  - 主机：`sendeltastudent.schoolis.cn`
  - 查询参数名：`semesterId`
  - 请求体字段名：—
  - 响应顶层字段：`data`、`msg`、`msgCN`、`msgEN`、`state`
  - data 结构：null

### `/api/DynamicScore/GetStuSemesterDynamicScore`

- 总分类：**read**
- GET（read，观察 3 次）
  - 主机：`sendeltastudent.schoolis.cn`
  - 查询参数名：`semesterId`
  - 请求体字段名：—
  - 响应顶层字段：`data`、`msg`、`msgCN`、`msgEN`、`state`
  - data 结构：object{studentSemesterDynamicScoreBasicDtos, scoreMappingList} fields: studentSemesterDynamicScoreBasicDtos: array<object{grade, classType, classId, className, classEName, subjectId, subjectName, subjectEName, isInGrade, subjectScore, scoreMappingId, updateDate, subjectTotalScore, scoreType, levelString}>; scoreMappingList: array<object{scoresMappingId, isUseGpa, scoreMappingConfigs}>

### `/api/DynamicScore/IsStudentSemesterScoreStorage`

- 总分类：**read**
- GET（read，观察 3 次）
  - 主机：`sendeltastudent.schoolis.cn`
  - 查询参数名：`semesterId`
  - 请求体字段名：—
  - 响应顶层字段：`data`、`msg`、`msgCN`、`msgEN`、`state`
  - data 结构：boolean

### `/api/DynamicScore/ListGpaSettings`

- 总分类：**read**
- GET（read，观察 3 次）
  - 主机：`sendeltastudent.schoolis.cn`
  - 查询参数名：—
  - 请求体字段名：—
  - 响应顶层字段：`data`、`msg`、`msgCN`、`msgEN`、`state`
  - data 结构：object{useDynamicGPA, showGPA} fields: useDynamicGPA: boolean; showGPA: boolean；object{useDynamicGPA} fields: useDynamicGPA: boolean

### `/api/Exam/GetList`

- 总分类：**read**
- GET（read，观察 1 次）
  - 主机：`sendeltastudent.schoolis.cn`
  - 查询参数名：`beginTime`、`endTime`、`key`、`pageIndex`、`pageSize`、`semesterId`、`subjectId`、`typeId`
  - 请求体字段名：—
  - 响应顶层字段：`data`、`msg`、`msgCN`、`msgEN`、`state`
  - data 结构：object{totalCount, currentIndex, itemCount, list} fields: totalCount: number; currentIndex: number; itemCount: number; list: array<empty>

### `/api/Exam/GetStuExamTypeListForSelect`

- 总分类：**read**
- GET（read，观察 1 次）
  - 主机：`sendeltastudent.schoolis.cn`
  - 查询参数名：`semesterId`
  - 请求体字段名：—
  - 响应顶层字段：`data`、`msg`、`msgCN`、`msgEN`、`state`
  - data 结构：array<empty>

### `/api/Exam/GetStuSubjectListForSelect`

- 总分类：**read**
- GET（read，观察 1 次）
  - 主机：`sendeltastudent.schoolis.cn`
  - 查询参数名：`semesterId`
  - 请求体字段名：—
  - 响应顶层字段：`data`、`msg`、`msgCN`、`msgEN`、`state`
  - data 结构：array<empty>

### `/api/LearningTask/ContinueAnswerForLearningtask`

- 总分类：**write**
- GET（write，观察 10 次）
  - 主机：`sendeltastudent.schoolis.cn`
  - 查询参数名：—
  - 请求体字段名：—
  - 响应顶层字段：`data`、`msg`、`msgCN`、`msgEN`、`state`
  - data 结构：boolean

### `/api/LearningTask/GetDetail`

- 总分类：**read**
- GET（read，观察 1 次）
  - 主机：`sendeltastudent.schoolis.cn`
  - 查询参数名：`learningTaskId`
  - 请求体字段名：—
  - 响应顶层字段：`data`、`msg`、`msgCN`、`msgEN`、`state`
  - data 结构：object{studentName, studentEName, lastEditor, id, learningTaskName, finishState, subjectName, subjectEName, learningTaskTypeName, learningTaskTypeEName, beginDate, endDate, totalScore, isInSubjectScore, score, classAvgScore, classMaxScore, knowledgePointCount, knowledgePointMasterLevel, classAvgKnowledgePointMasterLevel, classMaxKnowledgePointMasterLevel, comment, stuKnowledgePointMasterLevelList, content, isSynchroToMobiled, learningTaskDocuments, learningTaskState, isFirstSubmissionClosed, remark, learningTaskStudentDocuments, displayClassAvgScore, displayClassMaxScore, proPath, classId, subjectId, schoolSemesterId, evaProjects, scoreType, levelString, teacherCommentDocuments, studentLearningTaskResultId, mode, stuCommitTime, lastEditorId, publishTime, sourceType} fields: studentName: string; studentEName: string; lastEditor: object{eName, id, name}; id: number; learningTaskName: string; finishState: null; subjectName: string; subjectEName: string; learningTaskTypeName: string; learningTaskTypeEName: string; beginDate: string; endDate: string; totalScore: number; isInSubjectScore: boolean; score: number; classAvgScore: number; classMaxScore: number; knowledgePointCount: number; knowledgePointMasterLevel: null; classAvgKnowledgePointMasterLevel: null; classMaxKnowledgePointMasterLevel: null; comment: string; stuKnowledgePointMasterLevelList: null; content: string; isSynchroToMobiled: number; learningTaskDocuments: array<empty>; learningTaskState: number; isFirstSubmissionClosed: boolean; remark: string; learningTaskStudentDocuments: array<empty>; displayClassAvgScore: boolean; displayClassMaxScore: boolean; proPath: string; classId: number; subjectId: number; schoolSemesterId: number; evaProjects: array<object{isDisplayProportion, proportion, proPath, parentProId, eName, id, name}>; scoreType: number; levelString: null; teacherCommentDocuments: array<empty>

### `/api/LearningTask/GetList`

- 总分类：**read**
- GET（read，观察 9 次）
  - 主机：`sendeltastudent.schoolis.cn`
  - 查询参数名：`beginTime`、`endTime`、`key`、`mode`、`pageIndex`、`pageSize`、`semesterId`、`subjectId`、`typeId`
  - 请求体字段名：—
  - 响应顶层字段：`data`、`msg`、`msgCN`、`msgEN`、`state`
  - data 结构：object{totalCount, currentIndex, itemCount, list} fields: totalCount: number; currentIndex: number; itemCount: number; list: array<object{id, name, subjectName, subjectEName, subjectCode, typeName, typeEName, totalScore, beginTime, endTime, syncTime, score, disciplineState, finishState, knowledgePointMasterLevel, knowledgePointCount, isSynchroToMobiled, learningTaskState, scoreType, levelString, mode, isExempt, lastEditorId, lastEditorName, lastEditorEName, sourceType, isFirstSubmissionClosed}>

### `/api/LearningTask/GetStuLearningTaskTypeListForSelect`

- 总分类：**read**
- GET（read，观察 8 次）
  - 主机：`sendeltastudent.schoolis.cn`
  - 查询参数名：`semesterId`
  - 请求体字段名：—
  - 响应顶层字段：`data`、`msg`、`msgCN`、`msgEN`、`state`
  - data 结构：array<object{eName, id, name}>

### `/api/LearningTask/GetStuSubjectListForSelect`

- 总分类：**read**
- GET（read，观察 8 次）
  - 主机：`sendeltastudent.schoolis.cn`
  - 查询参数名：`semesterId`
  - 请求体字段名：—
  - 响应顶层字段：`data`、`msg`、`msgCN`、`msgEN`、`state`
  - data 结构：array<object{subjectCode, eName, id, name}>

### `/api/LearningTask/Save`

- 总分类：**write**
- POST（write，观察 1 次）
  - 主机：`sendeltastudent.schoolis.cn`
  - 查询参数名：—
  - 请求体字段名：`learningTaskId`、`learningTaskStudentDocuments`、`remark`
  - 响应顶层字段：`data`、`msg`、`msgCN`、`msgEN`、`state`
  - data 结构：boolean

### `/api/LearningTask/UploadDocument`

- 总分类：**write**
- POST（write，观察 1 次）
  - 主机：`sendeltastudent.schoolis.cn`
  - 查询参数名：—
  - 请求体字段名：`EAP2`、`fileBase`
  - 响应顶层字段：`data`、`msg`、`msgCN`、`msgEN`、`state`
  - data 结构：object{url, pdfUrl} fields: url: string; pdfUrl: string

### `/api/Lms/HasLmsSite`

- 总分类：**read**
- GET（read，观察 7 次）
  - 主机：`sendeltastudent.schoolis.cn`
  - 查询参数名：—
  - 请求体字段名：—
  - 响应顶层字段：`data`、`msg`、`msgCN`、`msgEN`、`state`
  - data 结构：boolean

### `/api/MemberShip/GetCode`

- 总分类：**read**
- POST（read，观察 2 次）
  - 主机：`sendeltastudent.schoolis.cn`
  - 查询参数名：—
  - 请求体字段名：—
  - 响应顶层字段：`data`、`msg`、`msgCN`、`msgEN`、`state`
  - data 结构：object{code, url} fields: code: string; url: string

### `/api/MemberShip/GetCurrentOrgConfigByOrg`

- 总分类：**read**
- GET（read，观察 27 次）
  - 主机：`sendeltastaff.schoolis.cn`、`sendeltastudent.schoolis.cn`
  - 查询参数名：—
  - 请求体字段名：—
  - 响应顶层字段：`data`、`msg`、`msgCN`、`msgEN`、`state`
  - data 结构：object{isEnabledDingTalk, isEnabledWeChat, isEnabledHaveDinner, isEnabledLeaveDinnerRollCall, isEnabledEditDinnerTime, isEnabledLeaveApprove, nonExecutiveClassName, nonExecutiveClassEnName, testName, testEnName, applicationName, applicationEnName, turnOnStudentResources, isEnableTis, isEnabledWeCom, showStudentScheduleTeacherInfo} fields: isEnabledDingTalk: boolean; isEnabledWeChat: boolean; isEnabledHaveDinner: boolean; isEnabledLeaveDinnerRollCall: boolean; isEnabledEditDinnerTime: null; isEnabledLeaveApprove: boolean; nonExecutiveClassName: string; nonExecutiveClassEnName: string; testName: string; testEnName: string; applicationName: string; applicationEnName: string; turnOnStudentResources: boolean; isEnableTis: boolean; isEnabledWeCom: boolean; showStudentScheduleTeacherInfo: boolean；object{isEnabledDingTalk, isEnabledWeChat, isEnabledHaveDinner, isEnabledLeaveDinnerRollCall, isEnabledEditDinnerTime, isEnabledLeaveApprove, nonExecutiveClassName, nonExecutiveClassEnName, testName, testEnName, applicationName, applicationEnName, isForwardSynchroEmployeeAndDepartment, chargeDivRate, openChargeDiv, openChargeAutoDiv, isWeChatMyPageDisplayClass, openEmployeeProfile, dailycheckSyncToSynthesizeassessment, dailycheckUseConfiguredFixedScore, dormSyncToSynthesizeassessment, zeroSyncToSynthesizeassessment, learningTaskTotalScoreInputLimit, hideHalfDayResidentToC, sedbergh, chiwayRepton, openMulitClassCourseTable, sourceSupportMultiSelect, enableLeaveConfirmReturnToSchool, isLeaveSchoolHidden, isNeedPayRecordRecruiter, enableClassTag, transcriptWatermark, isShowSpecialCaseLeave, isEnabledQuarterInputComment, hideAddFamilyAtStudent, turnOnStudentResources, enableQuestionnaireMatrixSingleChoiceSubmitLimit, isEnableQuestionnaireGroup, isEnabledStudentDiagnosis, isEnableStudentCourseClassSetting, isEnabledWeCom, isEnabledPayApproval, campusParentBearServiceFee, showStudentScheduleTeacherInfo} fields: isEnabledDingTalk: boolean; isEnabledWeChat: boolean; isEnabledHaveDinner: boolean; isEnabledLeaveDinnerRollCall: boolean; isEnabledEditDinnerTime: null; isEnabledLeaveApprove: boolean; nonExecutiveClassName: string; nonExecutiveClassEnName: string; testName: string; testEnName: string; applicationName: string; applicationEnName: string; isForwardSynchroEmployeeAndDepartment: boolean; chargeDivRate: number; openChargeDiv: boolean; openChargeAutoDiv: boolean; isWeChatMyPageDisplayClass: boolean; openEmployeeProfile: boolean; dailycheckSyncToSynthesizeassessment: boolean; dailycheckUseConfiguredFixedScore: boolean; dormSyncToSynthesizeassessment: boolean; zeroSyncToSynthesizeassessment: boolean; learningTaskTotalScoreInputLimit: boolean; hideHalfDayResidentToC: boolean; sedbergh: boolean; chiwayRepton: boolean; openMulitClassCourseTable: boolean; sourceSupportMultiSelect: boolean; enableLeaveConfirmReturnToSchool: boolean; isLeaveSchoolHidden: boolean; isNeedPayRecordRecruiter: boolean; enableClassTag: boolean; transcriptWatermark: string; isShowSpecialCaseLeave: boolean; isEnabledQuarterInputComment: boolean; hideAddFamilyAtStudent: boolean; turnOnStudentResources: boolean; enableQuestionnaireMatrixSingleChoiceSubmitLimit: boolean; isEnableQuestionnaireGroup: boolean; isEnabledStudentDiagnosis: boolean；object{isEnabledDingTalk, isEnabledWeChat, isEnabledHaveDinner, isEnabledLeaveDinnerRollCall, isEnabledEditDinnerTime, isEnabledLeaveApprove, nonExecutiveClassName, nonExecutiveClassEnName, testName, testEnName, applicationName, applicationEnName, turnOnStudentResources, isEnableTis, isEnabledWeCom} fields: isEnabledDingTalk: boolean; isEnabledWeChat: boolean; isEnabledHaveDinner: boolean; isEnabledLeaveDinnerRollCall: boolean; isEnabledEditDinnerTime: null; isEnabledLeaveApprove: boolean; nonExecutiveClassName: string; nonExecutiveClassEnName: string; testName: string; testEnName: string; applicationName: string; applicationEnName: string; turnOnStudentResources: boolean; isEnableTis: boolean; isEnabledWeCom: boolean

### `/api/MemberShip/GetCurrentStudentInfo`

- 总分类：**read**
- GET（read，观察 20 次）
  - 主机：`sendeltastudent.schoolis.cn`
  - 查询参数名：—
  - 请求体字段名：—
  - 响应顶层字段：`data`、`msg`、`msgCN`、`msgEN`、`state`
  - data 结构：object{isDefaultPWD, loginName, isEnableCourseAccount, cName, eName, userHeadImg, loginNameChangeTimes, schoolName, schoolEName, orgName, orgEName, languageType, isAuthenticated, orgId, orgStuLoginId, studentInfoId, schoolId, orgUserId, schoolIds, type, permissions} fields: isDefaultPWD: boolean; loginName: string; isEnableCourseAccount: boolean; cName: string; eName: string; userHeadImg: string; loginNameChangeTimes: number; schoolName: string; schoolEName: string; orgName: string; orgEName: string; languageType: number; isAuthenticated: boolean; orgId: number; orgStuLoginId: number; studentInfoId: number; schoolId: number; orgUserId: number; schoolIds: array<number>; type: number; permissions: array<empty>；string

### `/api/MemberShip/GetCurrentUser`

- 总分类：**read**
- GET（read，观察 2 次）
  - 主机：`sendeltastaff.schoolis.cn`
  - 查询参数名：—
  - 请求体字段名：—
  - 响应顶层字段：`data`、`msg`、`msgCN`、`msgEN`、`state`
  - data 结构：object{isDefaultPWD, loginName, isAuthenticated, displayName, orgId, orgUserId, schoolIds, authScopes, attributionSchools, type, openId, dingTalkUserId, weComCorpId, weComUserId, weComAgentId, phone, userHeadImg, permissions, authorizeType, languageType, weChatConfigType, weChatAppId, isWechatShared, familyId, clueIds, isDingTalkDrp, familyType, websiteType} fields: isDefaultPWD: boolean; loginName: string; isAuthenticated: boolean; displayName: string; orgId: number; orgUserId: number; schoolIds: array<number>; authScopes: null; attributionSchools: null; type: number; openId: null; dingTalkUserId: null; weComCorpId: null; weComUserId: null; weComAgentId: number; phone: null; userHeadImg: string; permissions: array<empty>; authorizeType: number; languageType: number; weChatConfigType: number; weChatAppId: string; isWechatShared: boolean; familyId: number; clueIds: null; isDingTalkDrp: boolean; familyType: null; websiteType: number

### `/api/MemberShip/GetOrg`

- 总分类：**read**
- GET（read，观察 2 次）
  - 主机：`sendeltastudent.schoolis.cn`
  - 查询参数名：—
  - 请求体字段名：—
  - 响应顶层字段：`data`、`msg`、`msgCN`、`msgEN`、`state`
  - data 结构：object{id, name, url, logoUrl, logoLoginUrl, backgroundPictureUrl, styleColor, buttonColor, disabled, eName, studentLoginUrl, studentSiteUrl, productVersion, isDingTalkDrp, isvSyncStatus} fields: id: number; name: string; url: string; logoUrl: string; logoLoginUrl: string; backgroundPictureUrl: string; styleColor: null; buttonColor: null; disabled: boolean; eName: string; studentLoginUrl: string; studentSiteUrl: null; productVersion: number; isDingTalkDrp: boolean; isvSyncStatus: number

### `/api/MemberShip/GetStudentCaptchaForLogin`

- 总分类：**read**
- GET（read，观察 1 次）
  - 主机：`sendeltastudent.schoolis.cn`
  - 查询参数名：—
  - 请求体字段名：—
  - 响应顶层字段：`data`、`msg`、`msgCN`、`msgEN`、`state`
  - data 结构：string

### `/api/MemberShip/IsEnableStudentCustomForm`

- 总分类：**read**
- GET（read，观察 7 次）
  - 主机：`sendeltastudent.schoolis.cn`
  - 查询参数名：—
  - 请求体字段名：—
  - 响应顶层字段：`data`、`msg`、`msgCN`、`msgEN`、`state`
  - data 结构：boolean

### `/api/MemberShip/ListUsedQuestionnaireTypes`

- 总分类：**read**
- GET（read，观察 7 次）
  - 主机：`sendeltastudent.schoolis.cn`
  - 查询参数名：—
  - 请求体字段名：—
  - 响应顶层字段：`data`、`msg`、`msgCN`、`msgEN`、`state`
  - data 结构：array<number>

### `/api/MemberShip/Login`

- 总分类：**write**
- POST（write，观察 1 次）
  - 主机：`sendeltastudent.schoolis.cn`
  - 查询参数名：`captcha`
  - 请求体字段名：`LanguageType`、`name`、`timestamp`
  - 响应顶层字段：`data`、`msg`、`msgCN`、`msgEN`、`state`
  - data 结构：boolean

### `/api/Schedule/ListScheduleByParent`

- 总分类：**read**
- POST（read，观察 3 次）
  - 主机：`sendeltastudent.schoolis.cn`
  - 查询参数名：—
  - 请求体字段名：`beginTime`、`endTime`
  - 响应顶层字段：`data`、`msg`、`msgCN`、`msgEN`、`state`
  - data 结构：array<object{scheduleType, rearrangementType, color, isAllDay, beginTime, endTime, formalCourseOrder, teacherList, playgroundName, playgroundEName, classInfo, remark, eName, id, name}>

### `/api/School/GetSchoolSemesters`

- 总分类：**read**
- GET（read，观察 17 次）
  - 主机：`sendeltastudent.schoolis.cn`
  - 查询参数名：—
  - 请求体字段名：—
  - 响应顶层字段：`data`、`msg`、`msgCN`、`msgEN`、`state`
  - data 结构：array<object{id, orgId, schoolId, year, semester, isNow, name, startDate, endDate, lastEndDate, isEdit}>

### `/api/StudyAbroad/GetStudentPromotionIdByStudentId`

- 总分类：**read**
- GET（read，观察 6 次）
  - 主机：`sendeltastudent.schoolis.cn`
  - 查询参数名：—
  - 请求体字段名：—
  - 响应顶层字段：`data`、`msg`、`msgCN`、`msgEN`、`state`
  - data 结构：object{studentPromotionId, unfinishedCount} fields: studentPromotionId: number; unfinishedCount: number

### `/v2/basic/CareerAssessment/MyAssessments`

- 总分类：**unknown**
- POST（unknown，观察 1 次）
  - 主机：`sendeltastudent.schoolis.cn`
  - 查询参数名：—
  - 请求体字段名：—
  - 响应顶层字段：`data`、`msg`、`msgCN`、`msgEN`、`state`
  - data 结构：null

### `/v2/basic/Semester/GetSchoolNowOrNearestSemester`

- 总分类：**read**
- POST（read，观察 2 次）
  - 主机：`sendeltastudent.schoolis.cn`
  - 查询参数名：—
  - 请求体字段名：`isFuture`、`schoolId`
  - 响应顶层字段：`data`、`msg`、`msgCN`、`msgEN`、`state`
  - data 结构：object{id, schoolId, year, semester, name, lastEndDate, startDate, endDate, isNow, isHistory} fields: id: number; schoolId: number; year: number; semester: number; name: string; lastEndDate: string; startDate: string; endDate: string; isNow: boolean; isHistory: boolean

### `/v2/clouddisk/File/Page`

- 总分类：**unknown**
- POST（unknown，观察 2 次）
  - 主机：`sendeltastudent.schoolis.cn`
  - 查询参数名：`folderId`
  - 请求体字段名：`createAtOrder`、`formats`、`page`、`sizeOrder`
  - 响应顶层字段：`data`、`msg`、`msgCN`、`msgEN`、`state`
  - data 结构：object{totalCount, currentIndex, itemCount, list} fields: totalCount: number; currentIndex: number; itemCount: number; list: array<empty>

### `/v2/clouddisk/Folder/Page`

- 总分类：**unknown**
- POST（unknown，观察 2 次）
  - 主机：`sendeltastudent.schoolis.cn`
  - 查询参数名：`parentId`
  - 请求体字段名：`createAtOrder`、`labelIds`、`page`、`sizeOrder`
  - 响应顶层字段：`data`、`msg`、`msgCN`、`msgEN`、`state`
  - data 结构：object{totalCount, currentIndex, itemCount, list} fields: totalCount: number; currentIndex: number; itemCount: number; list: array<empty>

### `/v2/clouddisk/Folder/StudentFolder`

- 总分类：**unknown**
- POST（unknown，观察 1 次）
  - 主机：`sendeltastudent.schoolis.cn`
  - 查询参数名：`studentId`
  - 请求体字段名：—
  - 响应顶层字段：`data`、`msg`、`msgCN`、`msgEN`、`state`
  - data 结构：object{isGroup, id, parentId, schoolId, belongType, labels, name, eName} fields: isGroup: boolean; id: number; parentId: number; schoolId: number; belongType: number; labels: array<empty>; name: string; eName: string

### `/v2/clouddisk/Share/ListSharedToMeTeachers`

- 总分类：**read**
- GET（read，观察 4 次）
  - 主机：`sendeltastudent.schoolis.cn`
  - 查询参数名：`studentId`
  - 请求体字段名：—
  - 响应顶层字段：`data`、`msg`、`msgCN`、`msgEN`、`state`
  - data 结构：array<empty>

### `/v2/clouddisk/StudentShare/SharedToMePagedList`

- 总分类：**read**
- POST（read，观察 2 次）
  - 主机：`sendeltastudent.schoolis.cn`
  - 查询参数名：—
  - 请求体字段名：`formats`、`page`、`sortModel`、`stuInfoId`
  - 响应顶层字段：`data`、`msg`、`msgCN`、`msgEN`、`state`
  - data 结构：object{totalCount, currentIndex, itemCount, list} fields: totalCount: number; currentIndex: number; itemCount: number; list: array<empty>

### `/v2/questionnaire/MobileQuestionaire/BeingEvaluatorResultForStudent`

- 总分类：**unknown**
- POST（unknown，观察 3 次）
  - 主机：`sendeltastaff.schoolis.cn`
  - 查询参数名：—
  - 请求体字段名：`beingEvaluatorId`、`id`
  - 响应顶层字段：`data`、`msg`、`msgCN`、`msgEN`、`state`
  - data 结构：object{evaluated, evaluateAt, valueList} fields: evaluated: boolean; evaluateAt: string; valueList: array<object{itemId, optionId, value, displayValue, multiColOptionList, remark}>

### `/v2/questionnaire/MobileQuestionaire/ListForStudent`

- 总分类：**read**
- POST（read，观察 5 次）
  - 主机：`sendeltastaff.schoolis.cn`
  - 查询参数名：—
  - 请求体字段名：`key`、`page`、`schoolId`、`type`
  - 响应顶层字段：`data`、`msg`、`msgCN`、`msgEN`、`state`
  - data 结构：object{totalCount, currentIndex, itemCount, list} fields: totalCount: number; currentIndex: number; itemCount: number; list: array<object{id, type, name, state, timeLimit, startTime, endTime, totalCount, completedCount, isAnonymous, evaluatorTypes}>

### `/v2/questionnaire/MobileQuestionaire/ListStatisticsForStudent`

- 总分类：**read**
- POST（read，观察 5 次）
  - 主机：`sendeltastaff.schoolis.cn`
  - 查询参数名：—
  - 请求体字段名：`page`、`schoolId`
  - 响应顶层字段：`data`、`msg`、`msgCN`、`msgEN`、`state`
  - data 结构：object{over, ongoing} fields: over: number; ongoing: number

### `/v2/questionnaire/Questionnaire/Detail`

- 总分类：**read**
- POST（read，观察 3 次）
  - 主机：`sendeltastaff.schoolis.cn`
  - 查询参数名：`id`
  - 请求体字段名：—
  - 响应顶层字段：`data`、`msg`、`msgCN`、`msgEN`、`state`
  - data 结构：object{id, schoolId, name, timeLimit, startTime, endTime, type, evaluatorType, status, title, isAnonymous, isSetupComplete, titleImgUrl, introduction, styleConfig, creatorId, lastEditAt, items, groupId, groupName, itemCascadingRules} fields: id: number; schoolId: number; name: string; timeLimit: boolean; startTime: string; endTime: string; type: number; evaluatorType: number; status: number; title: string; isAnonymous: boolean; isSetupComplete: boolean; titleImgUrl: string; introduction: string; styleConfig: string; creatorId: number; lastEditAt: string; items: array<object{id, question, description, type, isRequired, isEnableScore, sort, placeholder, options, totalScore, weight, isMatrixDisplay, matrixSingleChoiceRule}>; groupId: number; groupName: string; itemCascadingRules: array<empty>

## 静态发现但未观察到请求的接口

| 接口 | 推测分类 | 说明 |
|---|---|---|
| `/api/Common/GetCantonList` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/api/Common/GetCityList` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/api/Common/GetCountryForSelect` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/api/Common/GetCountrySchoolOrSchoolMajorTree` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/api/Common/GetDistrictTree` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/api/Common/GetNationForSelect` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/api/Common/GetNewCityList` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/api/Common/GetNewProvinceList` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/api/Common/GetOpenApiConfig` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/api/Common/GetProvinceList` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/api/Common/GetSencorsServerUrl` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/api/Common/GetShareConfig` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/api/Common/Heartbeat` | unknown | 来自静态文本扫描，仅路径，结构未知 |
| `/api/DynamicScore/GetDynamicScoreDetail` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/api/Exam/GetDetail` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/api/Exam/GetStatistics` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/api/Exam/GetStuExamTypeListForStatisticsSelect` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/api/Exam/GetStuSubjectListForStatisticsSelect` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/api/LearningTask/DownloadDocument` | unknown | 来自静态文本扫描，仅路径，结构未知 |
| `/api/LearningTask/GetStatistics` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/api/LearningTask/GetStuLearningTaskTypeListForStatisticsSelect` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/api/LearningTask/GetStuSubjectListForStatisticsSelect` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/api/Lms/RedirectToLms` | unknown | 来自静态文本扫描，仅路径，结构未知 |
| `/api/MemberShip/BannerList` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/api/MemberShip/BatchCreateEmployeeByImport` | unknown | 来自静态文本扫描，仅路径，结构未知 |
| `/api/MemberShip/BatchUpdateEmployeeByImport` | unknown | 来自静态文本扫描，仅路径，结构未知 |
| `/api/MemberShip/CanManagePlayground` | unknown | 来自静态文本扫描，仅路径，结构未知 |
| `/api/MemberShip/ChangeLoginName` | write | 来自静态文本扫描，仅路径，结构未知 |
| `/api/MemberShip/ChangePassword` | write | 来自静态文本扫描，仅路径，结构未知 |
| `/api/MemberShip/CheckBatchCreateEmployeeByImport` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/api/MemberShip/CheckOrgIsAuthorizedOpenPlatform` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/api/MemberShip/CheckOrgUserHasAdminRole` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/api/MemberShip/CheckStuValidateCode` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/api/MemberShip/CreateDepartment` | write | 来自静态文本扫描，仅路径，结构未知 |
| `/api/MemberShip/CreateEmployee` | write | 来自静态文本扫描，仅路径，结构未知 |
| `/api/MemberShip/CreateOrEditPlayground` | write | 来自静态文本扫描，仅路径，结构未知 |
| `/api/MemberShip/CreateRole` | write | 来自静态文本扫描，仅路径，结构未知 |
| `/api/MemberShip/CreateSchoolSemester` | write | 来自静态文本扫描，仅路径，结构未知 |
| `/api/MemberShip/DeleteDepartment` | write | 来自静态文本扫描，仅路径，结构未知 |
| `/api/MemberShip/DeleteEmployee` | write | 来自静态文本扫描，仅路径，结构未知 |
| `/api/MemberShip/DeletePlayground` | write | 来自静态文本扫描，仅路径，结构未知 |
| `/api/MemberShip/DeleteRole` | write | 来自静态文本扫描，仅路径，结构未知 |
| `/api/MemberShip/DeleteSchoolSemester` | write | 来自静态文本扫描，仅路径，结构未知 |
| `/api/MemberShip/EditEmployee` | write | 来自静态文本扫描，仅路径，结构未知 |
| `/api/MemberShip/EditOrgLogo` | write | 来自静态文本扫描，仅路径，结构未知 |
| `/api/MemberShip/EditRole` | write | 来自静态文本扫描，仅路径，结构未知 |
| `/api/MemberShip/ForgetPasswordToReset` | unknown | 来自静态文本扫描，仅路径，结构未知 |
| `/api/MemberShip/GetAuthScopeConfig` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/api/MemberShip/GetBelongSchool` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/api/MemberShip/GetContactByStuLoginName` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/api/MemberShip/GetCurrentOrgConfig` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/api/MemberShip/GetCurrentOrgConfigByHost` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/api/MemberShip/GetCurrentOrgConfigByOrgId` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/api/MemberShip/GetCurrentOrgConfigBySchool` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/api/MemberShip/GetCurrentUserBaseInfo` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/api/MemberShip/GetDepartmentEmpoyees` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/api/MemberShip/GetDepartmentTreeForSelect` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/api/MemberShip/GetDisplayNameAndLogo` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/api/MemberShip/GetEmployeeDetail` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/api/MemberShip/GetEmployeeExport` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/api/MemberShip/GetEmployeeImportTemplate` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/api/MemberShip/GetEmployeeList` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/api/MemberShip/GetLastSemesterEndDateAndNextSemesterStartDate` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/api/MemberShip/GetNoAuthenticationOrgConfig` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/api/MemberShip/GetNotSyncToDingTalkOrgUserIds` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/api/MemberShip/GetOpenPlatformAccessKey` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/api/MemberShip/GetOpenPlatformIsvList` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/api/MemberShip/GetOperabilityAndOneCardPassSchool` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/api/MemberShip/GetOperabilitySchool` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/api/MemberShip/GetOperabilitySchoolByOrgUserId` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/api/MemberShip/GetOperabilitySchoolForPlaygroundManage` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/api/MemberShip/GetOperableDepartmentEmployeeForSelect` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/api/MemberShip/GetOperableSchoolEmployeeForSelect` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/api/MemberShip/GetOrgDingTalkConfigForQrLogin` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/api/MemberShip/GetOrgEmployeeForSelect` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/api/MemberShip/GetOrgEmployeeTreeForSelect` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/api/MemberShip/GetOrgLogo` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/api/MemberShip/GetOrgMsgSurplus` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/api/MemberShip/GetOrgRoles` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/api/MemberShip/GetOrgStructures` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/api/MemberShip/GetOrgStructuresBySchoolId` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/api/MemberShip/GetOrgStructuresForEmployeeProfile` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/api/MemberShip/GetOrgWeComConfigForQrLogin` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/api/MemberShip/GetPlaygroundDetails` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/api/MemberShip/GetPlaygroundList` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/api/MemberShip/GetRolePermissions` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/api/MemberShip/GetSchoolEmployeeForSelect` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/api/MemberShip/GetSchoolNameAndLogo` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/api/MemberShip/GetSchoolNormalEmployees` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/api/MemberShip/GetSchoolSemesterByClassId` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/api/MemberShip/GetSchoolSessionForSelect` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/api/MemberShip/GetSchoolYearDetail` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/api/MemberShip/GetSemesterStartAndEndDate` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/api/MemberShip/GetStudentCaptchaForRetrieve` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/api/MemberShip/GetTeacherCaptchaForLogin` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/api/MemberShip/GetTeacherCaptchaForRetrieve` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/api/MemberShip/GetUserOperateDepartment` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/api/MemberShip/GetUserOperateDepartmentWithEmpoyees` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/api/MemberShip/GetUserPhoneByLoginName` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/api/MemberShip/HideHalfDayResidentToC` | unknown | 来自静态文本扫描，仅路径，结构未知 |
| `/api/MemberShip/IgnoreChangePassword` | unknown | 来自静态文本扫描，仅路径，结构未知 |
| `/api/MemberShip/ImportPlayground` | write | 来自静态文本扫描，仅路径，结构未知 |
| `/api/MemberShip/LoginByThirdCode` | write | 来自静态文本扫描，仅路径，结构未知 |
| `/api/MemberShip/LoginCourse` | write | 来自静态文本扫描，仅路径，结构未知 |
| `/api/MemberShip/LogOut` | unknown | 来自静态文本扫描，仅路径，结构未知 |
| `/api/MemberShip/OrgAuthorizedOpenPlatform` | unknown | 来自静态文本扫描，仅路径，结构未知 |
| `/api/MemberShip/OrgIsExistsPermission` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/api/MemberShip/PersonalAvatarUploadPath` | unknown | 来自静态文本扫描，仅路径，结构未知 |
| `/api/MemberShip/QueryCreatedSchoolYears` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/api/MemberShip/QueryCurrentUserOrgSchools` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/api/MemberShip/QueryDepartmentTree` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/api/MemberShip/QueryDepartmentTreeForPermission` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/api/MemberShip/QueryOrgSchools` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/api/MemberShip/QueryOrgWechatPlatformconfig` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/api/MemberShip/QuerySchoolPlaygrounds` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/api/MemberShip/QuerySchoolSemesters` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/api/MemberShip/QuerySchoolSemestersManage` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/api/MemberShip/RemoveOrgConfigCache` | write | 来自静态文本扫描，仅路径，结构未知 |
| `/api/MemberShip/ResetPassword` | write | 来自静态文本扫描，仅路径，结构未知 |
| `/api/MemberShip/RetrievePassword` | unknown | 来自静态文本扫描，仅路径，结构未知 |
| `/api/MemberShip/SendForgetPwdValidateCode` | unknown | 来自静态文本扫描，仅路径，结构未知 |
| `/api/MemberShip/SendResetPasswordSms` | unknown | 来自静态文本扫描，仅路径，结构未知 |
| `/api/MemberShip/SetCurrentSchoolSemester` | write | 来自静态文本扫描，仅路径，结构未知 |
| `/api/MemberShip/SetLanguage` | write | 来自静态文本扫描，仅路径，结构未知 |
| `/api/MemberShip/SetUsedForQR` | write | 来自静态文本扫描，仅路径，结构未知 |
| `/api/MemberShip/SyncDeptToDingTalk` | write | 来自静态文本扫描，仅路径，结构未知 |
| `/api/MemberShip/SyncEmployeesToDingTalk` | write | 来自静态文本扫描，仅路径，结构未知 |
| `/api/MemberShip/TeacherLoginByPhone` | unknown | 来自静态文本扫描，仅路径，结构未知 |
| `/api/MemberShip/TeacherSendLoginValidateCodeSms` | unknown | 来自静态文本扫描，仅路径，结构未知 |
| `/api/MemberShip/UnbindWechatAuthorization` | write | 来自静态文本扫描，仅路径，结构未知 |
| `/api/MemberShip/UpdateAuthScopeConfig` | write | 来自静态文本扫描，仅路径，结构未知 |
| `/api/MemberShip/UpdateDepartment` | write | 来自静态文本扫描，仅路径，结构未知 |
| `/api/MemberShip/UpdateDepartmentName` | write | 来自静态文本扫描，仅路径，结构未知 |
| `/api/MemberShip/UpdateSchoolSemester` | write | 来自静态文本扫描，仅路径，结构未知 |
| `/api/MemberShip/UpdateUserHeadImgUrl` | write | 来自静态文本扫描，仅路径，结构未知 |
| `/api/MemberShip/UploadCutImg` | write | 来自静态文本扫描，仅路径，结构未知 |
| `/api/MemberShip/ValidateResetPasswordCode` | unknown | 来自静态文本扫描，仅路径，结构未知 |
| `/api/MobileRollCall/GetCurrentOrgConfigBySchool` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/api/orguserburialpoint` | unknown | 来自静态文本扫描，仅路径，结构未知 |
| `/api/StudyAbroad/ChangePromotionTaskStatus` | write | 来自静态文本扫描，仅路径，结构未知 |
| `/api/StudyAbroad/DeletePromotionData` | write | 来自静态文本扫描，仅路径，结构未知 |
| `/api/StudyAbroad/DeleteStudyAbroadDocuments` | write | 来自静态文本扫描，仅路径，结构未知 |
| `/api/StudyAbroad/DownloadAbroadDocuments` | unknown | 来自静态文本扫描，仅路径，结构未知 |
| `/api/StudyAbroad/DownloadPromotionData` | unknown | 来自静态文本扫描，仅路径，结构未知 |
| `/api/StudyAbroad/GetPromotionDataList` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/api/StudyAbroad/GetPromotionDataUploaderForSelect` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/api/StudyAbroad/GetPromotionTaskDetails` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/api/StudyAbroad/GetPromotionTaskList` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/api/StudyAbroad/GetPromotionTaskUnfinishedCount` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/api/StudyAbroad/GetStudyAbroadDocumentsList` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/api/StudyAbroad/GetStudyAbroadDocumentsUploaderForSelect` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/api/StudyAbroad/SavePromotionData` | write | 来自静态文本扫描，仅路径，结构未知 |
| `/api/StudyAbroad/SaveStudyAbroadDocuments` | write | 来自静态文本扫描，仅路径，结构未知 |
| `/api/StudyAbroad/UploadPromotionData` | write | 来自静态文本扫描，仅路径，结构未知 |
| `/api/StudyAbroad/UploadStudyAbroadDocuments` | write | 来自静态文本扫描，仅路径，结构未知 |
| `/api/WechatDecisionCenter/AttendanceOfGrades` | unknown | 来自静态文本扫描，仅路径，结构未知 |
| `/api/WechatDecisionCenter/AttendanceStatistics` | unknown | 来自静态文本扫描，仅路径，结构未知 |
| `/api/WechatDecisionCenter/AttendanceWarningList` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/api/WechatDecisionCenter/DeleteDecisionCenterViewer` | write | 来自静态文本扫描，仅路径，结构未知 |
| `/api/WechatDecisionCenter/GetAttendanceDetail` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/api/WechatDecisionCenter/GetChargeStatistics` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/api/WechatDecisionCenter/GetClassAssessmentDetail` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/api/WechatDecisionCenter/GetClueStatistic` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/api/WechatDecisionCenter/GetDecisionCenterViewerList` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/api/WechatDecisionCenter/GetDecisitionCenterPermissionInfo` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/api/WechatDecisionCenter/GetDormCheckDetail` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/api/WechatDecisionCenter/GetEducationalAdministrationInfo` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/api/WechatDecisionCenter/GetInitializationBasicInfo` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/api/WechatDecisionCenter/GetLearningTaskDetail` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/api/WechatDecisionCenter/GetNormalAndMoralEducationInfo` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/api/WechatDecisionCenter/GetNotificationDetail` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/api/WechatDecisionCenter/GetRegistrationsByGrade` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/api/WechatDecisionCenter/GetSourceClueStatistics` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/api/WechatDecisionCenter/GetStudentEventDetail` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/api/WechatDecisionCenter/GetTeachingInfo` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/api/WechatDecisionCenter/GetUserEvaluations` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/api/WechatDecisionCenter/PeriodDaysAttendanceList` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/api/WechatDecisionCenter/SaveDecisionCenterViewer` | write | 来自静态文本扫描，仅路径，结构未知 |
| `/api/WechatDecisionCenter/SetUserEvaluation` | write | 来自静态文本扫描，仅路径，结构未知 |
| `/api/WeChatMemberShip/CanChangeRoles` | unknown | 来自静态文本扫描，仅路径，结构未知 |
| `/api/WeChatMemberShip/ChangeClueLogin` | write | 来自静态文本扫描，仅路径，结构未知 |
| `/api/WeChatMemberShip/ChangeRoles` | write | 来自静态文本扫描，仅路径，结构未知 |
| `/api/WeChatMemberShip/ChangeSchoolLogin` | write | 来自静态文本扫描，仅路径，结构未知 |
| `/api/WeChatMemberShip/ChangeStudentLogin` | write | 来自静态文本扫描，仅路径，结构未知 |
| `/api/WeChatMemberShip/ChangeStuPwd` | write | 来自静态文本扫描，仅路径，结构未知 |
| `/api/WeChatMemberShip/ChangeTeacherLogin` | write | 来自静态文本扫描，仅路径，结构未知 |
| `/api/WeChatMemberShip/ChangeTeacherLoginByRecordId` | write | 来自静态文本扫描，仅路径，结构未知 |
| `/api/WeChatMemberShip/CheckStudentLoginNameForRetrieve` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/api/WeChatMemberShip/CheckStudentSmsCodeForRetrieve` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/api/WeChatMemberShip/CheckTeacherLoginNameForRetrieve` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/api/WeChatMemberShip/CheckTeacherSmsCodeForRetrieve` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/api/WeChatMemberShip/ClueLogin` | unknown | 来自静态文本扫描，仅路径，结构未知 |
| `/api/WeChatMemberShip/ClueSendLoginValidateCodeSms` | unknown | 来自静态文本扫描，仅路径，结构未知 |
| `/api/WeChatMemberShip/FamilyBindAndLogin` | unknown | 来自静态文本扫描，仅路径，结构未知 |
| `/api/WeChatMemberShip/FamilyBindValidateCode` | unknown | 来自静态文本扫描，仅路径，结构未知 |
| `/api/WeChatMemberShip/FamilyChangeStudentLogin` | unknown | 来自静态文本扫描，仅路径，结构未知 |
| `/api/WeChatMemberShip/FamilyLogin` | unknown | 来自静态文本扫描，仅路径，结构未知 |
| `/api/WeChatMemberShip/FamilySendBindValidateCodeSms` | unknown | 来自静态文本扫描，仅路径，结构未知 |
| `/api/WeChatMemberShip/FamilySendLoginValidateCodeSms` | unknown | 来自静态文本扫描，仅路径，结构未知 |
| `/api/WeChatMemberShip/FamilySendQueryValidateCodeSms` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/api/WeChatMemberShip/GetBindedStudentAccountList` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/api/WeChatMemberShip/GetBindedTeacherAccountList` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/api/WeChatMemberShip/GetClueCaptchaForLoginValidateCode` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/api/WeChatMemberShip/GetFamilyCaptchaForBindValidateCode` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/api/WeChatMemberShip/GetFamilyCaptchaForQueryValidateCode` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/api/WeChatMemberShip/GetFamilyStudentAccountDetail` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/api/WeChatMemberShip/GetFamilyStudentAccounts` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/api/WeChatMemberShip/GetMobileApplicationTypes` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/api/WeChatMemberShip/GetOperabilitySchool` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/api/WeChatMemberShip/GetSchoolAdPictrueUrls` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/api/WeChatMemberShip/GetStudentAccoutDetails` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/api/WeChatMemberShip/GetStudentCaptchaForLogin` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/api/WeChatMemberShip/GetStudentCaptchaForRetrieve` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/api/WeChatMemberShip/GetStudySectionList` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/api/WeChatMemberShip/GetStuPhoneByLoginName` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/api/WeChatMemberShip/GetTeacherAccoutDetails` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/api/WeChatMemberShip/GetTeacherCaptchaForLogin` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/api/WeChatMemberShip/GetTeacherCaptchaForRetrieve` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/api/WeChatMemberShip/GetTeacherOrgsByPhone` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/api/WeChatMemberShip/GetUploadForm` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/api/WeChatMemberShip/GetUserPhoneByLoginName` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/api/WeChatMemberShip/GetValidatePhoneStudent` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/api/WeChatMemberShip/GetWebWechatShareBindQR` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/api/WeChatMemberShip/GetWebWechatShareEnrollmenPortalQR` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/api/WeChatMemberShip/GetWechatShareBindQR` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/api/WeChatMemberShip/HasMultiStudentBind` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/api/WeChatMemberShip/HasMultiTeacherBind` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/api/WeChatMemberShip/QueryFamilyByOrgIdAndStuentId` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/api/WeChatMemberShip/QuerySchoolInfo` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/api/WeChatMemberShip/QueryStuentByCredentialsNumAndName` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/api/WeChatMemberShip/QueryStuentByFamilyPhone` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/api/WeChatMemberShip/ReleaseFamilyBind` | unknown | 来自静态文本扫描，仅路径，结构未知 |
| `/api/WeChatMemberShip/ReleaseOATeacherBind` | unknown | 来自静态文本扫描，仅路径，结构未知 |
| `/api/WeChatMemberShip/ReleaseStudentBind` | unknown | 来自静态文本扫描，仅路径，结构未知 |
| `/api/WeChatMemberShip/ReleaseTeacherBind` | unknown | 来自静态文本扫描，仅路径，结构未知 |
| `/api/WeChatMemberShip/RetrievePassword` | unknown | 来自静态文本扫描，仅路径，结构未知 |
| `/api/WeChatMemberShip/RetrieveStudentPasswordForRetrieve` | unknown | 来自静态文本扫描，仅路径，结构未知 |
| `/api/WeChatMemberShip/RetrieveTeacherPasswordForRetrieve` | unknown | 来自静态文本扫描，仅路径，结构未知 |
| `/api/WeChatMemberShip/SendResetPasswordSms` | unknown | 来自静态文本扫描，仅路径，结构未知 |
| `/api/WeChatMemberShip/SendStudentSmsCode` | unknown | 来自静态文本扫描，仅路径，结构未知 |
| `/api/WeChatMemberShip/SendStudentSmsCodeForRetrieve` | unknown | 来自静态文本扫描，仅路径，结构未知 |
| `/api/WeChatMemberShip/SendTeacherSmsCode` | unknown | 来自静态文本扫描，仅路径，结构未知 |
| `/api/WeChatMemberShip/SendTeacherSmsCodeForRetrieve` | unknown | 来自静态文本扫描，仅路径，结构未知 |
| `/api/wechatMemberShip/SetLanguage` | write | 来自静态文本扫描，仅路径，结构未知 |
| `/api/WeChatMemberShip/SetLanguage` | write | 来自静态文本扫描，仅路径，结构未知 |
| `/api/WeChatMemberShip/StudentLogin` | unknown | 来自静态文本扫描，仅路径，结构未知 |
| `/api/WeChatMemberShip/StudentLoginForService` | unknown | 来自静态文本扫描，仅路径，结构未知 |
| `/api/WeChatMemberShip/StuIgnoreChangePassword` | unknown | 来自静态文本扫描，仅路径，结构未知 |
| `/api/WeChatMemberShip/StuRetrievePassword` | unknown | 来自静态文本扫描，仅路径，结构未知 |
| `/api/WeChatMemberShip/StuSendResetPasswordSms` | unknown | 来自静态文本扫描，仅路径，结构未知 |
| `/api/WeChatMemberShip/StuValidateResetPasswordCode` | unknown | 来自静态文本扫描，仅路径，结构未知 |
| `/api/WeChatMemberShip/TeacherLogin` | unknown | 来自静态文本扫描，仅路径，结构未知 |
| `/api/WeChatMemberShip/TeacherLoginByPhone` | unknown | 来自静态文本扫描，仅路径，结构未知 |
| `/api/WeChatMemberShip/TeacherLoginForService` | unknown | 来自静态文本扫描，仅路径，结构未知 |
| `/api/WeChatMemberShip/TeacherSendLoginValidateCodeSms` | unknown | 来自静态文本扫描，仅路径，结构未知 |
| `/api/WeChatMemberShip/UploadByMediaId` | write | 来自静态文本扫描，仅路径，结构未知 |
| `/api/WeChatMemberShip/ValidateResetPasswordCode` | unknown | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/api` | unknown | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/basic/CareerAssessment/BatchRemind` | unknown | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/basic/CareerAssessment/Detail` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/basic/CareerAssessment/DownloadReport` | unknown | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/basic/CareerAssessment/ListAll` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/basic/CareerAssessment/MyRecords` | unknown | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/basic/CareerAssessment/Overview` | unknown | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/basic/CareerAssessment/ProgressList` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/basic/CareerAssessment/Result` | unknown | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/basic/CareerAssessment/Submit` | write | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/basic/CareerAssessment/Toggle` | unknown | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/basic/FileUpload/UploadFile` | write | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/basic/FileUpload/UploadFileAnonymous` | write | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/basic/Media/GetOrCreateVideoTransCodeJob` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/basic/PageViewTrack/Add` | write | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/basic/PageViewTrack/AddWithReason` | write | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/clouddisk/File/BatchDownload` | unknown | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/clouddisk/File/Delete` | write | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/clouddisk/File/Detail` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/clouddisk/File/DownloadRecordPagedList` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/clouddisk/File/GetPreviewUrl` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/clouddisk/File/MoveTo` | unknown | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/clouddisk/File/Path` | unknown | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/clouddisk/File/RecentList` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/clouddisk/File/RecordRecent` | unknown | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/clouddisk/File/Rename` | unknown | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/clouddisk/File/Search` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/clouddisk/File/SearchAll` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/clouddisk/File/SearchContent` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/clouddisk/File/TempDownloadUrl` | unknown | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/clouddisk/File/Upload` | write | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/clouddisk/File/UploadOldFiles` | write | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/clouddisk/Folder/CheckNameDuplication` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/clouddisk/Folder/Create` | write | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/clouddisk/Folder/CreateGroup` | write | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/clouddisk/Folder/Delete` | write | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/clouddisk/Folder/DeleteGroup` | write | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/clouddisk/Folder/Detail` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/clouddisk/Folder/DownloadRecordPagedList` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/clouddisk/Folder/List` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/clouddisk/Folder/MoveTo` | unknown | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/clouddisk/Folder/Path` | unknown | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/clouddisk/Folder/Search` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/clouddisk/Folder/SearchGroup` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/clouddisk/Folder/SortGroup` | unknown | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/clouddisk/Folder/SystemTree` | unknown | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/clouddisk/Folder/Tree` | unknown | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/clouddisk/Folder/Update` | write | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/clouddisk/Folder/UpdateGroup` | write | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/clouddisk/FolderLabel/Create` | write | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/clouddisk/FolderLabel/Delete` | write | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/clouddisk/FolderLabel/List` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/clouddisk/FolderLabel/SetFolderLabel` | write | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/clouddisk/FolderLabel/Sort` | unknown | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/clouddisk/FolderLabel/Update` | write | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/clouddisk/Share/CancelShare` | write | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/clouddisk/Share/GetShareFileDetail` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/clouddisk/Share/GetShareFolderDetail` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/clouddisk/Share/RecordVisitCount` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/clouddisk/Share/SaveToMyCloudDisk` | write | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/clouddisk/Share/SharedByMePagedList` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/clouddisk/Share/SharedToMePagedList` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/clouddisk/Share/ShareToStudent` | unknown | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/clouddisk/Share/ShareToTeacher` | unknown | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/clouddisk/StudentShare/GetPreviewUrl` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/exam/Exam/BatchPublish` | unknown | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/exam/Exam/BatchPublishCheck` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/exam/Exam/CalHistoryExamRanks` | unknown | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/exam/Exam/Create` | write | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/exam/Exam/Delete` | write | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/exam/Exam/ExamAndLearningTaskShowScoreTypeSettings` | unknown | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/exam/Exam/ExportAdministratorClassStudent` | unknown | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/exam/Exam/ExportResult` | unknown | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/exam/Exam/ExportResults` | unknown | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/exam/Exam/ExportTemplate` | unknown | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/exam/Exam/ExportTemplateWithSubjectComment` | unknown | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/exam/Exam/GetAdministratorClassList` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/exam/Exam/GetAdministratorClassStudentInfoList` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/exam/Exam/GetExamListIdWhenExportAllData` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/exam/Exam/GetExportResults` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/exam/Exam/GetForUpdate` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/exam/Exam/GetImportResult` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/exam/Exam/GetInputProgressDetail` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/exam/Exam/GetReadedStatistic` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/exam/Exam/GetScoresImportedResult` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/exam/Exam/GetSimpleExamInfo` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/exam/Exam/GetStudentColumValuesByClassId` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/exam/Exam/GetStudentRecentExamScores` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/exam/Exam/GetSubjectImportTemplate` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/exam/Exam/Import` | write | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/exam/Exam/ImportAdministratorClassStudentOverAllComment` | write | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/exam/Exam/ImportSubjects` | write | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/exam/Exam/ImportWithSubjectComment` | write | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/exam/Exam/List` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/exam/Exam/ListClasses` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/exam/Exam/ListClassesWithInputedCount` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/exam/Exam/ListColumns` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/exam/Exam/ListForAnalysis` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/exam/Exam/ListForSelectClass` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/exam/Exam/ListInputClasses` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/exam/Exam/ListReaded` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/exam/Exam/ListStatisticResult` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/exam/Exam/ListStudentStatisticResult` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/exam/Exam/ListUserCreateCount` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/exam/Exam/Publish` | write | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/exam/Exam/ReminderInput` | unknown | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/exam/Exam/Revoke` | unknown | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/exam/Exam/Save` | write | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/exam/Exam/SaveOverallComment` | write | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/exam/Exam/SingleForAnalysis` | unknown | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/exam/Exam/StartImportScores` | unknown | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/exam/Exam/Update` | write | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/exam/Exam/UpdateExamAndLearningTaskShowScoreTypeSettings` | write | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/exam/Exam/ValiteIsHaveOverallComment` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/guide/components` | unknown | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/guide/reactivity` | unknown | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/questionnaire/MobileQuestionaire/BeingEvaluatorListForAnonymous` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/questionnaire/MobileQuestionaire/BeingEvaluatorListForStudent` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/questionnaire/MobileQuestionaire/BeingEvaluatorListForTeacher` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/questionnaire/MobileQuestionaire/BeingEvaluatorResultForTeacher` | unknown | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/questionnaire/MobileQuestionaire/ListForTeacher` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/questionnaire/MobileQuestionaire/ListStatisticsForTeacher` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/questionnaire/MobileQuestionaire/SaveForAnonymous` | write | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/questionnaire/MobileQuestionaire/SaveForStudent` | write | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/questionnaire/MobileQuestionaire/SaveForTeacher` | write | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/questionnaire/Questionnaire/BasicInfo` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/questionnaire/Questionnaire/BasicInfoForStudent` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/questionnaire/Questionnaire/BasicShareDetailForAnonymous` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/questionnaire/Questionnaire/CancelPublish` | write | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/questionnaire/Questionnaire/CheckEvaluator` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/questionnaire/Questionnaire/Close` | unknown | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/questionnaire/Questionnaire/Continue` | write | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/questionnaire/Questionnaire/Create` | write | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/questionnaire/Questionnaire/Delete` | write | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/questionnaire/Questionnaire/DeleteAndReturnDetail` | write | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/questionnaire/Questionnaire/DeleteAnswer` | write | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/questionnaire/Questionnaire/DetailForAnonymous` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/questionnaire/Questionnaire/DetailWithRules` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/questionnaire/Questionnaire/GetBeingEvaluators` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/questionnaire/Questionnaire/GetEvaluatorAndBeingEvaluatorCount` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/questionnaire/Questionnaire/GetFilledCount` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/questionnaire/Questionnaire/GetQuestionnaireConfig` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/questionnaire/Questionnaire/GetSetRuleResult` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/questionnaire/Questionnaire/GetShareDetail` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/questionnaire/Questionnaire/GetTemporary` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/questionnaire/Questionnaire/GetUnFilledCount` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/questionnaire/Questionnaire/ListQuestionnaireGroup` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/questionnaire/Questionnaire/ListTemplates` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/questionnaire/Questionnaire/ModifyQuestionnaireGroup` | write | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/questionnaire/Questionnaire/Page` | unknown | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/questionnaire/Questionnaire/PageForEvaluation360` | unknown | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/questionnaire/Questionnaire/Pause` | unknown | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/questionnaire/Questionnaire/Publish` | write | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/questionnaire/Questionnaire/Rule` | unknown | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/questionnaire/Questionnaire/SaveTemporary` | write | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/questionnaire/Questionnaire/SendReminder` | unknown | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/questionnaire/Questionnaire/SetRule` | write | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/questionnaire/Questionnaire/SetShareDetail` | write | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/questionnaire/Questionnaire/TemplateDetail` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/questionnaire/Questionnaire/TemplateDetailForAnonymous` | read | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/questionnaire/Questionnaire/Update` | write | 来自静态文本扫描，仅路径，结构未知 |
| `/v2/questionnaire/Questionnaire/UpdateBasicInfo` | write | 来自静态文本扫描，仅路径，结构未知 |

## 静态发现但未观察到请求的路由

- `/newstu/login`
- `/newstu/preview`

## 说明与限制

- 已观察接口只代表本次捕获会话访问过的页面；未访问的模块不会出现。
- 静态发现是前端文本扫描，可能有误报或漏掉动态拼接的路径，需以实际请求为准。
- 读写分类是启发式；任何写入接口在使用前都要逐个人工确认。
- 本工具不记录任何值，字段含义与请求语义仍需针对性核查。
