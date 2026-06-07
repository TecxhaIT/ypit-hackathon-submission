const { ai_usages } = require('../models')

async function trackAiUsage({ owner_id, school_id, user_id, purpose, model_used, prompt_tokens, completion_tokens, total_tokens, response_status }) {
  try {
    await ai_usages.create({
      owner_id: owner_id || null,
      school_id: school_id || null,
      user_id: user_id || null,
      purpose: purpose || 'general',
      model_used: model_used || 'unknown',
      prompt_tokens: prompt_tokens || 0,
      completion_tokens: completion_tokens || 0,
      total_tokens: total_tokens || 0,
      response_status: response_status || 'success'
    })
  } catch (err) {
    console.error('Failed to track AI usage:', err.message)
  }
}

module.exports = { trackAiUsage }
