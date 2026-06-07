// services/AIService.js

import { ChatOpenAI} from '@langchain/openai';
import { pipeline } from '@xenova/transformers';
import { MemoryVectorStore } from 'langchain/vectorstores/memory';
import { Document } from '@langchain/core/documents';
import { RecursiveCharacterTextSplitter } from 'langchain/text_splitter';
import dotenv from 'dotenv';
import fetch from 'node-fetch';
import { FaissStore } from "@langchain/community/vectorstores/faiss";
import { JsonOutputParser,StructuredOutputParser } from "@langchain/core/output_parsers";
import { ChatPromptTemplate, MessagesPlaceholder } from "@langchain/core/prompts";
import { HumanMessage, AIMessage, SystemMessage } from '@langchain/core/messages';
import { createToolCallingAgent, AgentExecutor } from 'langchain/agents';
import { fileURLToPath } from 'url'
import { createRequire } from 'module'
import { readFileSync } from 'fs';
import path from 'path';
import { createTools, buildToolSystemPrompt } from './tools/index.js'
const require = createRequire(import.meta.url)
const { trackAiUsage } = require('../utils/trackAiUsage')
// const vectorStore = new FaissStore(embeddings, {});

dotenv.config();
const openAiChat = new ChatOpenAI({
  apiKey: process.env.AI_API_KEY,
  configuration: {
    baseURL: process.env.AI_BASE_URL,
  },
  modelName: process.env.AI_MODEL_NAME,
  temperature: 0.7,
});
const lowTempChat = new ChatOpenAI({
  apiKey: process.env.AI_API_KEY,
  configuration: {
    baseURL: process.env.AI_BASE_URL,
  },
  modelName: process.env.AI_MODEL_NAME,
  temperature: 0.1,
});
const fallbackChat = new ChatOpenAI({
  apiKey: process.env.OPENAI_API_KEY,
  configuration: {
    baseURL: process.env.OPENAI_BASE_URL,
  },
  modelName: process.env.OPENAI_MODEL_NAME,
  temperature: 0.1,
})
const embeddingModel = new ChatOpenAI({
  apiKey: process.env.GITHUB_API_KEY,
  configuration: {
    baseURL: process.env.GITHUB_BASE_URL,
  },
  modelName: process.env.GITHUB_EMBEDDING_MODEL_NAME,
  temperature: 0.7,
})
class AIService {
  constructor() {
    this.summarizer = null;
    this.embeddingModel = null;
    this.vectorStore = null;
  }
  async _trackUsage(response, meta) {
    const usage = response?.response_metadata?.usage || response?.response_metadata?.tokenUsage || {}
    await trackAiUsage({
      owner_id: meta?.owner_id,
      school_id: meta?.school_id,
      user_id: meta?.user_id,
      purpose: meta?.purpose || 'general',
      model_used: meta?.model_used || process.env.AI_MODEL_NAME,
      prompt_tokens: usage.prompt_tokens ?? usage.promptTokens ?? usage.input_tokens ?? 0,
      completion_tokens: usage.completion_tokens ?? usage.completionTokens ?? usage.output_tokens ?? 0,
      total_tokens: usage.total_tokens ?? usage.totalTokens ?? 0,
      response_status: 'success'
    })
  }
  _mapMessages(messages) {
    return messages.map(m => ({
      role: m.role === 'user' ? 'user' : 'assistant',
      content: m.content
    }));
  }
  _extractUsageMeta(authContext, purpose) {
    if (!authContext) return null
    return {
      owner_id: authContext.ownerId,
      school_id: authContext.schoolId,
      user_id: authContext.userId,
      purpose: purpose || 'general',
      model_used: process.env.AI_MODEL_NAME
    }
  }
  async initializeLocalModels() {
    if (!this.summarizer) {
      this.summarizer = await pipeline('summarization', 'Xenova/distilbart-cnn-12-6');
    }
    if (!this.embeddingModel) {
      this.embeddingModel = await pipeline('feature-extraction', 'Xenova/all-MiniLM-L6-v2');
    }
  }
  async summarizeTextLocally(text) {
    await this.initializeLocalModels();
    const output = await this.summarizer(text, { max_length: 500, min_length: 100 });
    return output[0].summary_text;
  }
  async getTextEmbedding(text) {
    await this.initializeLocalModels();
    const output = await this.embeddingModel(text, { pooling: 'mean', normalize: true });
    return output.data;
  }
  async chatWithOpenRouter(promptMessage, usageMeta) {
    const prompt = ChatPromptTemplate.fromMessages(promptMessage)
    const chain = prompt.pipe(openAiChat)
    const result = await chain.invoke();
    if (usageMeta) await this._trackUsage(result, usageMeta)
    return result.text;
  }
  async chatDirect(messages, usageMeta) {
    // Direct call without template parsing
    const result = await openAiChat.invoke(messages);
    if (usageMeta) await this._trackUsage(result, usageMeta)
    return result.content;
  }
  async *chatDirectStream(messages) {
    const stream = await openAiChat.stream(messages);
    for await (const chunk of stream) {
      yield chunk.content;
    }
  }

  async chatWithTools(messages, authContext, reportContext = {}) {
    const tools = await createTools(authContext)
    const systemPrompt = buildToolSystemPrompt(authContext)

    const contextPrompt = Object.keys(reportContext).length > 0
      ? `\nContext: ${JSON.stringify(reportContext)}`
      : '';

    const fullMessages = [
      { role: 'system', content: systemPrompt + contextPrompt },
      ...this._mapMessages(messages)
    ]

    const modelWithTools = lowTempChat.bindTools(tools)
    let iterations = 0
    const maxIterations = 6
    let finalText = ''
    let totalTokensUsed = { prompt_tokens: 0, completion_tokens: 0, total_tokens: 0 }

    while (iterations < maxIterations) {
      iterations++
      const response = await modelWithTools.invoke(fullMessages)

      const usage = response?.response_metadata?.usage
      if (usage) {
        totalTokensUsed.prompt_tokens += usage.prompt_tokens || 0
        totalTokensUsed.completion_tokens += usage.completion_tokens || 0
        totalTokensUsed.total_tokens += usage.total_tokens || 0
      }

      if (response.tool_calls && response.tool_calls.length > 0) {
        for (const tc of response.tool_calls) {
          const tool = tools.find(t => t.name === tc.name)
          if (!tool) {
            fullMessages.push({
              role: 'tool',
              content: `Unknown tool: ${tc.name}`,
              tool_call_id: tc.id
            })
            continue
          }
          try {
            const result = await tool.invoke(tc.args)
            const noDataPatterns = [
              /^no\s+\w+\s+found/i,
              /^no\s+results?\s+found/i,
              /^no\s+data/i,
              /^no\s+active/i
            ]
            const isEmpty = typeof result === 'string' && noDataPatterns.some(p => p.test(result.trim()))
            fullMessages.push({
              role: 'tool',
              content: isEmpty ? 'none' : result,
              tool_call_id: tc.id
            })
          } catch (err) {
            fullMessages.push({
              role: 'tool',
              content: JSON.stringify({ error: err.message }),
              tool_call_id: tc.id
            })
          }
        }
        continue
      }

    finalText = response.content
    break
  }

  const usageMeta = this._extractUsageMeta(authContext, 'report_agent')
  if (usageMeta) {
    trackAiUsage({ ...usageMeta, ...totalTokensUsed })
  }

  if (!finalText) {
      return { text: 'I was unable to complete your request. Please try again.' }
    }

    return { text: finalText }
  }

  async *chatWithToolsStream(messages, authContext, reportContext = {}) {
    const tools = await createTools(authContext)
    const systemPrompt = buildToolSystemPrompt(authContext).replace(/\{/g, '{{').replace(/\}/g, '}}')

    const contextPrompt = Object.keys(reportContext).length > 0
      ? `\nContext: ${JSON.stringify(reportContext)}`.replace(/\{/g, '{{').replace(/\}/g, '}}')
      : '';

    const prompt = ChatPromptTemplate.fromMessages([
      ['system', systemPrompt + contextPrompt],
      new MessagesPlaceholder('chat_history'),
      ['human', '{input}'],
      new MessagesPlaceholder('agent_scratchpad')
    ])

    const agent = createToolCallingAgent({
      llm: lowTempChat,
      tools,
      prompt
    })

    const agentExecutor = new AgentExecutor({
      agent,
      tools,
      maxIterations: 6
    })

    const chatHistory = messages.slice(0, -1).map(m =>
      m.role === 'user' ? new HumanMessage(m.content) :
      m.role === 'system' ? new SystemMessage(m.content) :
      new AIMessage(m.content)
    )
    const userInput = messages[messages.length - 1]?.content || ''

    try {
      const events = agentExecutor.streamEvents(
        { input: userInput, chat_history: chatHistory },
        { version: 'v2' }
      )

      let planSteps = []
      let finalText = ''
      let toolCallIndex = 0
      const toolRuns = {}
      let totalTokensUsed = { prompt_tokens: 0, completion_tokens: 0, total_tokens: 0 }

      for await (const event of events) {
        switch (event.event) {
          case 'on_chat_model_stream': {
            const chunk = event.data?.chunk
            if (chunk?.content) {
              const delta = typeof chunk.content === 'string' ? chunk.content : ''
              if (delta) {
                finalText += delta
                yield { type: 'text', content: delta }
              }
            }
            break
          }
           case 'on_chat_model_end': {
            const usage = event.data?.output?.response_metadata?.usage
            if (usage) {
              totalTokensUsed.prompt_tokens += usage.prompt_tokens || 0
              totalTokensUsed.completion_tokens += usage.completion_tokens || 0
              totalTokensUsed.total_tokens += usage.total_tokens || 0
            }
            break
          }
           case 'on_tool_start': {
            const runId = event.run_id
            const step = {
              index: toolCallIndex++,
              name: event.name,
              args: JSON.stringify(event.data?.input || {})
            }
            toolRuns[runId] = step
            planSteps.push(step)
            yield { type: 'plan', steps: [...planSteps] }
            yield { type: 'tool_call', name: step.name, args: step.args, index: step.index }
            break
          }
          case 'on_tool_end': {
            const runId = event.run_id
            const step = toolRuns[runId]
            if (step) {
              let summary = 'Completed'
              try {
                const output = event.data?.output
                if (typeof output === 'string') {
                  summary = output.substring(0, 100)
                } else if (typeof output === 'object' && output !== null) {
                  const text = output.text || output.output || output.result || JSON.stringify(output)
                  summary = typeof text === 'string' ? text.substring(0, 100) : 'Completed'
                }
              } catch {
                summary = 'Completed'
              }
              yield { type: 'tool_result', name: event.name, summary, index: step.index }
              delete toolRuns[runId]
            }
            break
          }
        }
      }

      if (!finalText) {
        yield { type: 'error', message: 'I was unable to complete your request. Please try again.' }
        return
      }

      const usageMeta = this._extractUsageMeta(authContext, 'report_agent_stream')
      if (usageMeta) {
        trackAiUsage({ ...usageMeta, ...totalTokensUsed })
      }

      yield { type: 'done', text: finalText }
    } catch (err) {
      console.error('AgentExecutor stream failed:', err)
      yield { type: 'error', message: err.message || 'Stream failed' }
    }
  }

  async outputWithParser(promptMessages,format,variables, usageMeta) {
    const prompt = ChatPromptTemplate.fromMessages(promptMessages)
    const outputParser = StructuredOutputParser.fromZodSchema(format)
    const chain = prompt.pipe(openAiChat).pipe(outputParser) 
    const result = await chain.invoke({
      ...variables,
      format_instructions: outputParser.getFormatInstructions()
    })
    if (usageMeta) {
      const raw = result?.raw || {}
      trackAiUsage({ ...usageMeta, prompt_tokens: raw.prompt_tokens || 0, completion_tokens: raw.completion_tokens || 0, total_tokens: raw.total_tokens || 0 })
    }
    return result;
  }
  
  async directOpenRouterCall(prompt, model = 'mistralai/mistral-7b-instruct', usageMeta) {
    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model,
        messages: [{ role: 'user', content: prompt }],
      }),
    });

    const data = await response.json();
    if (usageMeta && data?.usage) {
      trackAiUsage({ ...usageMeta, prompt_tokens: data.usage.prompt_tokens || 0, completion_tokens: data.usage.completion_tokens || 0, total_tokens: data.usage.total_tokens || 0 })
    }
    return data.choices?.[0]?.message?.content || 'No response';
  }
  // ✳️ RAG Initialization: index content
  async initializeRAGFromText(rawText) {
    await this.initializeLocalModels();

    const splitter = new RecursiveCharacterTextSplitter({
      chunkSize: 500,
      chunkOverlap: 50,
    });

    const chunks = await splitter.createDocuments([rawText]);

    const docsWithEmbeddings = await Promise.all(
      chunks.map(async (doc) => ({
        ...doc,
        metadata: {},
        vector: await this.getTextEmbedding(doc.pageContent),
      }))
    );

    this.vectorStore = await MemoryVectorStore.fromDocuments(
      docsWithEmbeddings.map(({ pageContent, vector }) =>
        new Document({ pageContent, metadata: { vector } })
      ),
      {
        embeddingFn: async (text) => {
          const output = await this.getTextEmbedding(text);
          return output;
        },
      }
    );

    // console.log(`🔎 Vector Store initialized with ${docsWithEmbeddings.length} chunks.`);
  }
  // ✳️ Ask with Retrieval
  async askWithRAG(question) {
    if (!this.vectorStore) return 'Vector store is not initialized.';

    const similarDocs = await this.vectorStore.similaritySearch(question, 3);
    const context = similarDocs.map((doc) => doc.pageContent).join('\n---\n');

    const finalPrompt = `
    You are an AI assistant using the following context to answer a question.

    Context:
    ${context}

    Question:
    ${question}
    `.trim();

    return await this.chatWithOpenRouter(finalPrompt);
  }

  async generateTimetable(params) {
    const { classPeriods, subjects, weeks, aiPreferences, sectionAssignments, busySlots, existingTimetable } = params
    const { activeDays: rawDays, subjectWeights, constraints } = aiPreferences || {}

    const activeDays = Array.isArray(rawDays) && rawDays.length > 0
      ? rawDays.map(d => typeof d === 'string' ? d : ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'][d - 1] || 'Monday')
      : ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday']

    const dayNameToNum = { 'Monday': 1, 'Tuesday': 2, 'Wednesday': 3, 'Thursday': 4, 'Friday': 5, 'Saturday': 6, 'Sunday': 7 }
    const activeDayNums = activeDays.map(d => dayNameToNum[d] || 1)

    const subjectWeightLines = subjects
      .map(s => `ID ${s.id}: ${s.slug || s.name}: ${subjectWeights?.[s.id] || 0} periods/week`)
      .filter(l => !l.endsWith(': 0 periods/week'))

    const totalSlots = activeDays.length * classPeriods.length
    const totalWeight = subjectWeightLines.reduce((sum, l) => {
      const m = l.match(/: (\d+) periods\/week/)
      return sum + (m ? parseInt(m[1]) : 0)
    }, 0)

    if (totalWeight === 0) {
      throw new Error('Total subject weight is zero — assign at least one period per subject.')
    }

    const periodLines = classPeriods.map(p => `  ID ${p.id}: ${p.title} (${p.start_time}-${p.end_time})`)

    const busyLines = (busySlots || []).map(b => `  Teacher ${b.teacher_id} busy Day ${b.day_num} Period ${b.class_period_id}`)

    const existingLines = existingTimetable?.length
      ? `\nExisting timetable to optimize:\n${JSON.stringify(existingTimetable.slice(0, 30))}${existingTimetable.length > 30 ? `\n... and ${existingTimetable.length - 30} more` : ''}`
      : ''

    const systemPrompt = `You are a school timetable scheduling expert. Generate an optimized weekly timetable.

RULES:
1. Distribute each subject evenly across the week — no clustering all on one day
2. Academic subjects (Math, English, Science, Languages) belong in morning periods
3. Arts, PE, Music, and less academic subjects belong in afternoon periods
4. Same subject should not be back-to-back unless explicitly requested
5. Respect teacher busy slots — no teacher can be in two places at once
6. Use only the subject_ids and class_period_ids provided — never invent IDs
7. The total entries MUST exactly equal ${totalWeight}
8. Output ONLY valid JSON — no markdown, no explanation outside the JSON structure
9. Include a "report" field explaining key scheduling decisions, distribution rationale, and how constraints were handled`

    const userPrompt = `Generate a timetable:

Days: ${activeDays.join(', ')} (${activeDays.length} days)
Periods per day: ${classPeriods.length} (${totalSlots} total slots)
Required subject placements: ${totalWeight}

Subjects to schedule:
${subjectWeightLines.join('\n')}

Periods:
${periodLines.join('\n')}

${busyLines.length ? `Teacher busy slots:\n${busyLines.join('\n')}` : ''}
User constraints: ${constraints || 'None'}
${existingLines}

Return JSON: { "timetable": [{ "subject_id": number, "day_num": number (1=Mon..7=Sun), "class_period_id": number }], "unplaced": number, "report": "string explaining reasoning" }

The timetable array must contain exactly ${totalWeight} entries using only these day numbers: [${activeDayNums.join(', ')}]. The "unplaced" field should be 0 if all subjects were placed.

The "report" should be a concise, human-readable paragraph (2-4 sentences) explaining key decisions: how subjects were distributed across days, why certain subjects went to morning vs afternoon, and how constraints or busy slots were handled.`

    const messages = [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt }
    ]

    const result = await lowTempChat.invoke(messages)
    let text = typeof result.content === 'string' ? result.content : ''

    const jsonMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/)
    if (jsonMatch) text = jsonMatch[1].trim()

    const parsed = JSON.parse(text)

    if (!parsed.timetable || !Array.isArray(parsed.timetable)) {
      throw new Error('AI returned invalid timetable format')
    }

    const usageMeta = params.owner_id ? { owner_id: params.owner_id, user_id: params.userId, school_id: params.school_id, purpose: 'timetable_ai' } : null
    if (usageMeta) await this._trackUsage(result, usageMeta)

    return parsed
  }

  async *reportAgentStream(messages, reportContext, authContext = null) {
    if (authContext && authContext.ownerId) {
      let fallback = false
      const inner = this.chatWithToolsStream(messages, authContext, reportContext || {})
      for await (const event of inner) {
        if (event.type === 'error') {
          fallback = true
          console.warn('Tool agent failed, falling back to plain stream:', event.message)
          break
        }
        yield event
      }
      if (fallback) {
        yield* this._plainStream(messages, reportContext)
      }
      return
    }

    yield* this._plainStream(messages, reportContext)
  }

  async *_plainStream(messages, reportContext) {
    const systemPrompt = this._getReportSystemPrompt(reportContext);
    const fullMessages = [
      { role: 'system', content: systemPrompt },
      ...this._mapMessages(messages)
    ];

    let fullText = '';
    const models = [
      { label: 'primary', chat: lowTempChat },
      { label: 'fallback', chat: fallbackChat }
    ]
    for (const { label, chat } of models) {
      try {
        const stream = await chat.stream(fullMessages);
        for await (const chunk of stream) {
          if (chunk.content) {
            fullText += chunk.content;
            yield { type: 'text', content: chunk.content };
          }
        }
        yield { type: 'done', text: fullText };
        return
      } catch (error) {
        console.warn(`${label} model failed:`, error.message)
      }
    }
    yield { type: 'error', message: 'All AI models failed. Please try again later.' }
  }

  // Report Agent: Q&A with context and optional UI generation
  async reportAgent(messages, reportContext, authContext = null) {
    if (authContext && authContext.ownerId) {
      try {
        return await this.chatWithTools(messages, authContext, reportContext || {})
      } catch (err) {
        console.warn('Tool agent failed, falling back to plain chat:', err.message)
      }
    }

    const systemPrompt = this._getReportSystemPrompt(reportContext);
    const fullMessages = [
      { role: 'system', content: systemPrompt },
      ...this._mapMessages(messages)
    ];
    const models = [
      { label: 'primary', chat: lowTempChat },
      { label: 'fallback', chat: fallbackChat }
    ]
    for (const { label, chat } of models) {
      try {
        const result = await chat.invoke(fullMessages)
        return { text: result.content };
      } catch (error) {
        console.warn(`${label} model failed:`, error.message)
      }
    }
    return { text: 'Sorry, I encountered an error processing your request.' }
  }

  _getReportSystemPrompt(context) {
    const userName = context?.user_name || 'user';
    const contextString = context ? `\nCtx: ${JSON.stringify(context)}` : '';

    // Cache the prompt template to avoid reading it from disk on every call
    if (!this._reportSystemPromptTemplate) {
      const __dirname = path.dirname(fileURLToPath(import.meta.url));
      this._reportSystemPromptTemplate = readFileSync(path.join(__dirname, './report_agent_system_prompt.md'), 'utf-8');
    }

    return this._reportSystemPromptTemplate
      .replace('{userName}', userName)
      .replace('{context}', contextString)
      .trim();
  }
}

export default new AIService();
