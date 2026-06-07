var express = require('express');
var router = express.Router();
const multer = require('multer')
var AIController = require('../../controllers/aiTools')
const upload = multer({storage:multer.memoryStorage()})
const uploadDisk = require('../../config/multer')
const asyncHandler = require('../../middlewares/asyncHandler');
const checkAiQuota = require('../../middlewares/checkAiQuota')

router.get('/usage-stats', asyncHandler(AIController.usageStats));
router.post('/summarize-note', checkAiQuota, upload.array('files'), asyncHandler(AIController.summarizer))
router.post('/apps/score-suggestion', checkAiQuota, asyncHandler(AIController.getAIScoreSuggestion))
router.post('/apps/generate-feedback', checkAiQuota, asyncHandler(AIController.getAIFeedback))
router.post('/apps/generate-report-template', checkAiQuota, asyncHandler(AIController.generateReportTemplate))
router.post('/apps/writer', checkAiQuota, asyncHandler(AIController.writer))
router.post('/suggest-field', checkAiQuota, asyncHandler(AIController.suggestField));
router.post('/generic-chat', checkAiQuota, upload.array('files'), asyncHandler(AIController.genericChat));
router.post('/apps/generate-quiz', checkAiQuota, upload.array('files'), asyncHandler(AIController.generateQuizQuestions))
router.post('/upload-files', uploadDisk.array('files', 10), asyncHandler(AIController.uploadFiles));
router.post('/report-agent', checkAiQuota, asyncHandler(AIController.reportAgent));
router.post('/report-agent/stream', checkAiQuota, asyncHandler(AIController.reportAgentStream));
router.get('/conversations', asyncHandler(AIController.getConversations));
router.post('/conversations', asyncHandler(AIController.saveConversation));
router.put('/conversations', asyncHandler(AIController.updateConversation));
router.delete('/conversations', asyncHandler(AIController.deleteConversation));
router.post('/conversations/generate-title', checkAiQuota, asyncHandler(AIController.generateConversationTitle));
router.post('/conversations/summarize', checkAiQuota, asyncHandler(AIController.summarizeConversation));
router.post('/transcribe', upload.single('audio'), asyncHandler(AIController.transcribe));
router.post('/tts', asyncHandler(AIController.tts));
router.post('/tts/stream', asyncHandler(AIController.ttsStream));
router.get('/audio-providers', asyncHandler(AIController.audioProviders));
router.get('/models', asyncHandler(AIController.listModels));
router.get('/voices', asyncHandler(AIController.listVoices));

module.exports = router