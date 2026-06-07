const aiTools = {}
// const AIService = (await import('../services/AIService.mjs')).default;   
const { parseAIFiles } = require('../utils/helper')
const {z} = require('zod')
const {agent_conversations, agent_messages} = require('../models')

aiTools.summarizer = async (req,res) =>{
    const {text} = req.body
    const AIService = (await import('../services/AIService.mjs')).default;
    const contentList = await parseAIFiles(req.files)
    const systemPrompt =   `You are a helpful summarization assistant. Summarize the given text clearly and concisely in 1 or 2 paragraphs. only summarize, don't attempt to define or dilate content!`
    const userPrompt = `Summarize this:\n\n${text}`
    const prompt = [
        {role:'system', content: systemPrompt},
        {role:'human', content:
            [
                {type:'text', text:userPrompt},
                ...(contentList.length > 0 ? contentList : [])
            ]
        }
    ]
    if (text.trim().length < 20 && contentList.length === 0) {
        const error = new Error('Not enough content to summarize. Add text or upload a file.');
        error.status = 400;
        throw error;
    }
    const response = await AIService.chatWithOpenRouter(prompt)
    res.status(200).send(response)
}
aiTools.getAIScoreSuggestion = async(req,res)=>{
    const AIService = (await import("../services/AIService.mjs")).default;
    const { maxPoints, question_text, studentAnswer,questionSolution } = req.body;


    // ==============================
    // 🧠 PROMPT CONSTRUCTION
    // ==============================
    const systemPrompt = `You are an automated grading assistant. Evaluate the student's response critically and provide a score suggestion and a brief, one-sentence rationale.
        
        you are to output as JSON in the following structure below:
        Formatting instructions: {format_instructions} `.trim();

    const userPrompt = `You are an expert quiz grader. Analyze the student's answer against the question and provide a score suggestion. The maximum possible points are ${maxPoints}.
        Question: "${question_text}"
        Student's Answer: "${studentAnswer}"
        Teacher's Solution:"${questionSolution}"
        
        Provide your response as a JSON object strictly following the schema.
    `.trim();

    // ==============================
    // ✅ ZOD SCHEMA VALIDATION
    // ==============================
    const format = z.object({
        suggestedScore: z.number().describe('The calculated score, must be between 0 and the max points.'),
        rationale: z.string().describe('A one-sentence reason for the suggested score.'),
    });

    // ==============================
    // 💬 MESSAGE CONSTRUCTION
    // ==============================
    const messages = [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
    ];

    // ==============================
    // 🚀 GPT-5 CALL
    // ==============================
    const schoolId = req.body.school_id || null
    const usageMeta = { owner_id: req.user?.owner_id, school_id: schoolId, user_id: req.user?.id, purpose: 'score_suggestion' }
    const raw = await AIService.outputWithParser(messages, format, {
        // model: "gpt-5",
        temperature: 0.7,
        top_p: 0.9,
    }, usageMeta);

    // ==============================
    // 📦 RESPONSE
    // ==============================
    return res.status(200).send(raw);
}
aiTools.getAIFeedback = async(req,res)=>{
    const AIService = (await import("../services/AIService.mjs")).default;
    const { maxPoints, current_score, question_text, studentAnswer} = req.body;


    // ==============================
    // 🧠 PROMPT CONSTRUCTION
    // ==============================
    const systemPrompt = `You are a supportive teacher. Provide 2-3 sentences of specific, constructive feedback that helps the student improve, focusing on clarity, depth, and accuracy. Do not assign a score.. `
    const userPrompt = `Generate concise, constructive, and encouraging feedback for students based on their quiz response..
        Question: "${question_text}"
        Student's Answer: "${studentAnswer}"
        current Grade (estimated/manual):"${current_score}/${maxPoints}"
    `.trim();

    // ==============================
    // ✅ ZOD SCHEMA VALIDATION
    // ==============================
    // const format = z.object({
    //     suggestedScore: z.number().describe('The calculated score, must be between 0 and the max points.'),
    //     rationale: z.string().describe('A one-sentence reason for the suggested score.'),
    // });

    // ==============================
    // 💬 MESSAGE CONSTRUCTION
    // ==============================
    const messages = [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
    ];

    // ==============================
    // 🚀 GPT-5 CALL
    // ==============================
    const raw = await AIService.chatWithOpenRouter(messages);

    // ==============================
    // 📦 RESPONSE
    // ==============================
    return res.status(200).send(raw);
}
aiTools.generateTimetableData = async(req,res)=>{
}

aiTools.generateReportTemplate = async (req, res) => {
    const AIService = (await import("../services/AIService.mjs")).default;
    const { description } = req.body;
    const contentList = await parseAIFiles(req.files);

    const systemPrompt = `You are an expert report card template designer for TAMS360.
    Your task is to generate a JSON structure for a report card template based on the user's description.
    If images or documents are provided, analyze their content, layout, colors, and structure to replicate them as closely as possible using the available components.

    The output must be a valid JSON object with a single key "elements" which is an array of element objects.
    
    The canvas size is 210mm width x 297mm height (A4).
    All coordinates (x, y) and dimensions (w, h) are in millimeters (mm).
    
    Available Component Types:
    - 'ReportHeader': Logo and school info. Props: style.logoFit ('contain'|'cover'), style.photoFit.
    - 'StudentInfo': Student details. Props: variant ('lines'|'table'), fields (array of {{label, path}}).
    - 'GradesTable': Main subject scores. Props: variant (e.g. 'quarterReport1Sheet'), settings ({{showCA, showExam, etc}}).
    - 'PerformanceSummary': stats (average, rank). Props: settings ({{showTotalScore, showAverage, etc}}).
    - 'Attendance': Attendance summary. Props: settings ({{showOpened, showPresent}}).
    - 'Comments': Remarks and signatures. Props: settings ({{showTeacherComment, principalCommentLabel}}).
    - 'RatingKey': Legend for skills (1-5). Props: settings ({{showIndexNumber, title}}).
    - 'SkillsRating': Affective/Psychomotor skills. Props: skillType (string), ratingType ('numerical'|'alphabetical').
    - 'GradingKey': Legend for subject grades. Variant ('default'|'table').
    - 'text': Static/Dynamic text. Supports {{variable.path}}. style: {{fontSize, textAlign, textTransform, color}}.
    - 'image': Photos or graphics. content: URL or {{path}}.
    - 'Icon': UI icons. content: 'icon-[prefix--name]' (e.g. 'icon-[mdi--star]').
    - 'Date': content: 'now' or path. format: 'DD/MM/YYYY'.
    - 'Divider': dividerType ('horizontal'|'vertical').
    - 'container': Flexbox group. layout: {{type: 'flex', direction, gap, padding, align}}. children: []. style: {{backgroundImage}}.
    - 'Loop': Repeats children for a data array. dataPath: 'records.marks'. layout: {{direction, gap, padding}}. children: [].
    - 'Table': Custom grid. content: [[string]]. merges: [{{row, col, rowspan, colspan}}]. dataPath: 'records.marks'. dataStartRow: 2. subPath: 'nested_array'. settings: {{sort: {{key, direction}}, showHeader}}. subRowMergedColumns: [number] (indices of columns to auto-merge if parent data is identical).
    - 'Shape': variant ('rectangle'|'circle'|'ellipse'|'line'|'check'|'badge'|'custom'). style: {{fill, stroke, strokeWidth}}. content (for 'custom'): SVG path 'd'.
    
    Element Object Schema:
    {{
        "id": "string (unique)",
        "type": "string (one of the types above)",
        "x": number (mm), "y": number (mm), "w": number (mm), "h": number (mm), "rotation": number (deg), "opacity": number (0-1), "zIndex": number,
        "page": number (0-indexed page number),
        "content": "string (optional)",
        "style": {{ "fontSize": "12px", "color": "#000000", "textAlign": "left", "backgroundColor": "transparent", "borderRadius": 0, "boxShadow": "string" }},
        "settings": {{ ... }}, "fields": [], "children": [], "variant": "string", "subRowMergedColumns": []
    }}

    Guidelines:
    1. Arrange elements logically (Header top, Info below, Grades middle, Comments bottom).
    2. Use reasonable dimensions (Width 210mm is full width).
    3. Coordinates are relative to the top-left of the page OR the parent container if nested.
    3. Return ONLY valid JSON.
    `.trim();

    const userPrompt = `Description: ${String(description || '').replace(/\{/g, '{{').replace(/\}/g, '}}')}`;
    const messages = [
        { role: "system", content: systemPrompt },
        { 
            role: "user", 
            content: [
                { type: "text", text: userPrompt },
                ...(contentList.length > 0 ? contentList : [])
            ] 
        }
    ];

    const schoolId = req.body.school_id || null
    const usageMeta_report = { owner_id: req.user?.owner_id, school_id: schoolId, user_id: req.user?.id, purpose: 'report_template' }
    const response = await AIService.chatWithOpenRouter(messages, usageMeta_report);
    let jsonStr = (response.content || response).replace(/```json/g, '').replace(/```/g, '').trim();
    
    return res.status(200).send(JSON.parse(jsonStr));
}

aiTools.writer = async (req, res) => {
    const AIService = (await import("../services/AIService.mjs")).default;
    const { prompt, context } = req.body;

    const systemPrompt = `You are an intelligent writing assistant embedded in a text editor.
    Your goal is to help the user write, edit, or generate text based on their instructions.
    - If context is provided, apply the prompt to that context (e.g., "rewrite this", "fix grammar", "expand").
    - If no context is provided, generate text based on the prompt.
    - Output ONLY the result text. Do not include conversational filler like "Here is the text:".`;

    const userMessage = context 
        ? `Context:\n"""\n${context}\n"""\n\nInstruction: ${prompt}`
        : prompt;

    const messages = [{ role: "system", content: systemPrompt }, { role: "user", content: userMessage }];
    const schoolId = req.body.school_id || null
    const usageMeta = { owner_id: req.user?.owner_id, school_id: schoolId, user_id: req.user?.id, purpose: 'writer' }
    const response = await AIService.chatWithOpenRouter(messages, usageMeta);
    return res.status(200).send(response);
}

aiTools.generateQuizQuestions = async (req, res) => {
    const AIService = (await import("../services/AIService.mjs")).default;
    const { totalCount, difficulty, prompt } = req.body;

    const counts = JSON.parse(req.body.counts || "{}");
    const lessonPlans = JSON.parse(req.body.lessonPlans || "[]");
    
    const lessonPlanText = lessonPlans.map(lp => {
        return `
            Topic: ${lp.topic}
            Subject: ${lp.subject}
            Keywords: ${lp?.keywords?.join(', ') || ''}
            grade: ${lp.grade}
            Objectives:
            - ${lp?.objectives?.join('\n- ') || ''}
        `;
    }).join('\n');

    if (!totalCount || !difficulty) {
        const error = new Error("Missing required fields: totalCount, difficulty, or lessonPlans.");
        error.status = 400;
        throw error;
    }

    const contentList = await parseAIFiles(req.files);

    const systemPrompt = `You are an expert educational assessment creator. Create a quiz with ${totalCount} questions.
    Difficulty Level: ${difficulty}
    Distribution:
    - Multiple Choice (mcq): ${counts.mcq || 0}
    - True/False (polar): ${counts.polar || 0}
    - Fill-in-the-blank (cloze): ${counts.cloze || 0}
    - Essay: ${counts.essay || 0}

    Guidelines:
    1. Ensure questions are directly relevant to the provided Lesson Plans and Context.
    2. For MCQ, provide 4 options (option_a to option_d).
    3. For Polar, options are typically True/False.
    4. For Cloze, provide 'question_text' as the full sentence with the answer, and 'incomplete_text' as the sentence with the blank.
    5. Include necessary math symbols and expressions using KaTeX-compatible LaTeX syntax.
    6. wrap the expression like this: <span data-math="true" data-content="\\frac{{7}}{{11}}" class="math-source-node">$\\frac{{7}}{{11}}$</span>  

    Output ONLY a valid JSON object with a "data" array containing the questions.
    Each question object should adhere to this structure:
    {{
      "question_type": "mcq" | "polar" | "cloze" | "essay",
      "correct_option": "option_a|option_b.. for mcq and polar questions",
      "question_text": "string",
      "incomplete_text": "string (optional)",
      "total_mark": number (max 1 for mcq and polar),
      "option_a": "string (optional)", 
      "option_b": "string (optional)", 
      "option_c": "string (optional)", 
      "option_d": "string (optional)"
    }}
    `;

    const userPrompt = `Context / Content:
    ${lessonPlanText}
    
    ${prompt ? `Additional Instructions: ${prompt}` : ''}
    `.trim().replace(/\{/g, '{{').replace(/\}/g, '}}');

    const messages = [
        { role: "system", content: systemPrompt },
        {
            role: "user",
            content: [
                { type: "text", text: userPrompt },
                ...(contentList.length > 0 ? contentList : [])
            ]
        },
    ];

    const schoolId = req.body.school_id || null
    const usageMeta = { owner_id: req.user?.owner_id, school_id: schoolId, user_id: req.user?.id, purpose: 'quiz_generation' }
    const response = await AIService.chatWithOpenRouter(messages, usageMeta);
    
    let jsonStr = response.replace(/```json/g, '').replace(/```/g, '').trim();
    const raw = JSON.parse(jsonStr);
    
    return res.status(200).send(raw);
}

aiTools.suggestField = async (req, res) => {
    const AIService = (await import('../services/AIService.mjs')).default;
    const { field, value, context } = req.body;

    if (!field || !value) {
        return res.status(400).send({ message: 'field and value are required' });
    }

    const format = z.object({
        suggestions: z.array(z.string()).describe('Suggested values for the input field')
    });

    const systemPrompt = `You are an AI assistant that suggests values for form fields.
Given a field name, the current user input, and optional context (e.g. existing records),
suggest 1-5 completion or correction options that make sense.
Return ONLY valid JSON matching the format instructions.`;

    const userPrompt = [
        { type: 'text', text: `Field: ${field}\nCurrent input: "${value}"\nContext: ${JSON.stringify(context || {})}` }
    ];

    const messages = [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt }
    ];

    const usageMeta = { owner_id: req.user?.owner_id, school_id: req.body.school_id || null, user_id: req.user?.id, purpose: 'field_suggestion' };
    const result = await AIService.outputWithParser(messages, format, { temperature: 0.3 }, usageMeta);
    return res.status(200).send(result);
}

aiTools.genericChat = async (req, res) => {
    const AIService = (await import('../services/AIService.mjs')).default;
    const { userPrompt, systemPrompt, stream } = req.body;
    const contentList = await parseAIFiles(req.files);

    if (!userPrompt && contentList.length === 0) {
        const error = new Error('No content provided for AI interaction.');
        error.status = 400;
        throw error;
    }

    const messages = [
        { role: 'system', content: systemPrompt || 'You are a helpful AI assistant. Be concise — avoid repeating information already present in the conversation. If the request is unclear, ask clarifying questions. When multiple approaches are possible, present options and ask the user to choose. Before performing multi-step actions, explain your plan and get user confirmation.' },
        {
            role: 'user',
            content: [
                { type: 'text', text: userPrompt },
                ...(contentList.length > 0 ? contentList : [])
            ]
        }
    ];

    try {
        const schoolId = req.body.school_id || null
        const usageMeta = { owner_id: req.user?.owner_id, school_id: schoolId, user_id: req.user?.id, purpose: 'generic_chat' }
        const response = await AIService.chatWithOpenRouter(messages, usageMeta);

        if (stream === 'true') {
            res.writeHead(200, {
                'Content-Type': 'text/event-stream',
                'Cache-Control': 'no-cache',
                'Connection': 'keep-alive',
            });
            response.pipe(res);
        } else {
            res.status(200).send(response);
        }
    } catch (error) {
        console.error('Error in genericChat:', error);
        res.status(error.status || 500).send({ message: error.message || 'Internal Server Error' });
    }
};

aiTools.uploadFiles = async (req, res) => {
  const contentList = await parseAIFiles(req.files);
  const baseUrl = `${req.protocol}://${req.get('host')}`;
  const files = (req.files || []).map(f => {
    const relativePath = f.path.replace(/\\/g, '/');
    const urlPath = relativePath.replace(/^uploads\//, '');
    return {
      name: f.originalname,
      type: f.mimetype,
      size: f.size,
      url: `${baseUrl}/files/${urlPath}`
    };
  });
  res.json({ content: contentList, files });
};

aiTools.reportAgent = async (req, res) => {
    const AIService = (await import('../services/AIService.mjs')).default;
    const { messages, reportContext } = req.body;

    if (!messages || !Array.isArray(messages) || messages.length === 0) {
        const error = new Error('Messages array is required.');
        error.status = 400;
        throw error;
    }

    const schoolIdValue = reportContext?.school_id || reportContext?.sid || req.body.school_id || null
    const studentIdValue = reportContext?.studentId || reportContext?.student_id || req.user?.student?.id || null
    const ctx = {
        ...(reportContext || {}),
        user_type: req.user?.user_type,
        user_name: req.user?.name,
        school_id: schoolIdValue,
        schoolId: schoolIdValue,
        student_id: studentIdValue,
        studentId: studentIdValue
    }
    const authContext = {
        ownerId: req.user?.owner_id,
        branchId:req.user?.branch_id,
        schoolId: ctx.school_id,
        userId: req.user?.id,
        userType: req.user?.user_type
    }

    try {
        const response = await AIService.reportAgent(messages, ctx, authContext);
        res.status(200).send(response);
    } catch (error) {
        console.error('Error in reportAgent:', error);
        res.status(error.status || 500).send({ message: error.message || 'Internal Server Error' });
    }
};

aiTools.reportAgentStream = async (req, res) => {
    const AIService = (await import('../services/AIService.mjs')).default;
    const { messages, reportContext } = req.body;

    if (!messages || !Array.isArray(messages) || messages.length === 0) {
        res.status(400).send({ message: 'Messages array is required.' });
        return;
    }
    const schoolIdValue = reportContext?.school_id || reportContext?.sid || req.body.school_id || null
    const studentIdValue = reportContext?.studentId || reportContext?.student_id || req.user?.student?.id || null
    const enrichedContext = {
        ...(reportContext || {}),
        user_type: req.user?.user_type,
        user_name: req.user?.name,
        school_id: schoolIdValue,
        schoolId: schoolIdValue,
        student_id: studentIdValue,
        studentId: studentIdValue
    }
    const authContext = {
        ownerId: req.user?.owner_id,
        branchId:req.user?.branch_id,
        schoolId: enrichedContext.school_id,
        userId: req.user?.id,
        userType: req.user?.user_type
    }

    res.writeHead(200, {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
        'X-Accel-Buffering': 'no'
    });

    try {
        const stream = AIService.reportAgentStream(messages, enrichedContext, authContext);
        for await (const event of stream) {
            res.write(`data: ${JSON.stringify(event)}\n\n`);
            if (event.type === 'done' || event.type === 'error') {
                break;
            }
        }
    } catch (error) {
        console.error('Error in reportAgentStream:', error);
        res.write(`data: ${JSON.stringify({ type: 'error', message: error.message || 'Internal Server Error' })}\n\n`);
    } finally {
        res.write('data: [DONE]\n\n');
        res.end();
    }
};

async function replaceMessages(conversationId, messages) {
  await agent_messages.destroy({ where: { conversation_id: conversationId } });
  if (Array.isArray(messages) && messages.length > 0) {
    const records = messages.map(m => ({
      conversation_id: conversationId,
      role: m.role || 'user',
      content: m.content || '',
      images: m.images ? (typeof m.images === 'string' ? m.images : JSON.stringify(m.images)) : null,
      attachments: m.attachments ? (typeof m.attachments === 'string' ? m.attachments : JSON.stringify(m.attachments)) : null,
      createdAt: m.createdAt ? new Date(m.createdAt) : new Date()
    }));
    await agent_messages.bulkCreate(records);
  }
}

aiTools.getConversations = async (req, res) => {
    const ownerId = req.user.owner_id;
    const userId = req.user.id;
    const { page_key, tab_key, uuid } = req.query;
    const messageOffset = parseInt(req.query.message_offset) || 0;
    const messageLimit = parseInt(req.query.message_limit) || 0;

    try {
        const where = { owner_id: ownerId, user_id: userId };
        if (uuid) {
            where.uuid = uuid;
        } else {
            if (page_key) where.page_key = page_key;
            if (tab_key) where.tab_key = tab_key;
        }

        const conversations = await agent_conversations.findAll({
            where,
            order: [['updatedAt', 'DESC']],
            limit: 50,
        });

        for (const conv of conversations) {
            const msgWhere = { conversation_id: conv.id };

            if (messageLimit > 0) {
                const msgs = await agent_messages.findAll({
                    where: msgWhere,
                    order: [['createdAt', 'DESC']],
                    offset: messageOffset,
                    limit: messageLimit,
                    attributes: ['id', 'role', 'content', 'images', 'attachments', 'createdAt']
                });
                msgs.reverse();
                conv.dataValues.messages = msgs;
                conv.dataValues.messageTotal = await agent_messages.count({ where: msgWhere });
            } else {
                const msgs = await agent_messages.findAll({
                    where: msgWhere,
                    order: [['createdAt', 'ASC']],
                    attributes: ['id', 'role', 'content', 'images', 'attachments', 'createdAt']
                });
                conv.dataValues.messages = msgs;
            }
        }

        res.status(200).send(conversations);
    } catch (error) {
        console.error('Error getting conversations:', error);
        res.status(500).send({ message: error.message });
    }
};

aiTools.saveConversation = async (req, res) => {
    const ownerId = req.user.owner_id;
    const userId = req.user.id;
    const { page_key, tab_key: rawTabKey, uuid, title, messages } = req.body;
    const tab_key = rawTabKey;

    if (!page_key || !tab_key || !messages) {
        const error = new Error('page_key, tab_key, and messages are required.');
        error.status = 400;
        throw error;
    }

    try {
        let conversation, created = false;

        if (uuid) {
            conversation = await agent_conversations.findOne({
                where: { uuid, owner_id: ownerId, user_id: userId }
            });
            if (conversation) {
                conversation.page_key = page_key;
                conversation.tab_key = tab_key;
                conversation.title = title || conversation.title;
                await conversation.save();
            } else {
                conversation = await agent_conversations.create({
                    owner_id: ownerId,
                    user_id: userId,
                    page_key,
                    tab_key,
                    uuid,
                    title: title || `${page_key} - ${tab_key}`,
                });
                created = true;
            }
        } else {
            const existing = await agent_conversations.findOne({
                where: { owner_id: ownerId, user_id: userId, page_key, tab_key }
            });
            if (existing) {
                existing.title = title || existing.title;
                await existing.save();
                conversation = existing;
            } else {
                conversation = await agent_conversations.create({
                    owner_id: ownerId,
                    user_id: userId,
                    page_key,
                    tab_key,
                    uuid: require('crypto').randomUUID(),
                    title: title || `${page_key} - ${tab_key}`,
                });
                created = true;
            }
        }

        await replaceMessages(conversation.id, messages);

        const saved = await agent_conversations.findOne({
            where: { id: conversation.id },
            include: [{ model: agent_messages, as: 'messages', attributes: ['id', 'role', 'content', 'images', 'attachments', 'createdAt'] }]
        });
        res.status(created ? 201 : 200).send(saved || conversation.toJSON());
    } catch (error) {
        console.error('Error saving conversation:', error);
        res.status(500).send({ message: error.message });
    }
};

aiTools.updateConversation = async (req, res) => {
    const ownerId = req.user.owner_id;
    const userId = req.user.id;
    const { uuid, title, messages } = req.body;

    if (!uuid) {
        const error = new Error('uuid is required.');
        error.status = 400;
        throw error;
    }

    try {
        const conversation = await agent_conversations.findOne({
            where: { uuid, owner_id: ownerId, user_id: userId }
        });

        if (!conversation) {
            return res.status(404).send({ message: 'Conversation not found' });
        }

        if (title !== undefined) conversation.title = title;
        await conversation.save();

        if (messages !== undefined) {
            await replaceMessages(conversation.id, messages);
        }

        const saved = await agent_conversations.findOne({
            where: { id: conversation.id },
            include: [{ model: agent_messages, as: 'messages', attributes: ['id', 'role', 'content', 'images', 'attachments', 'createdAt'] }]
        });
        res.status(200).send(saved || conversation.toJSON());
    } catch (error) {
        console.error('Error updating conversation:', error);
        res.status(500).send({ message: error.message });
    }
};

aiTools.deleteConversation = async (req, res) => {
    const ownerId = req.user.owner_id;
    const userId = req.user.id;
    const { page_key, tab_key, uuid } = { ...req.body, ...req.query };

    if (!page_key && !tab_key && !uuid) {
        const error = new Error('page_key/tab_key or uuid is required.');
        error.status = 400;
        throw error;
    }

    try {
        const where = { owner_id: ownerId, user_id: userId };
        if (uuid) {
            where.uuid = uuid;
        } else {
            where.page_key = page_key;
            where.tab_key = tab_key;
        }

        const conversations = await agent_conversations.findAll({ where });
        for (const conv of conversations) {
            await agent_messages.destroy({ where: { conversation_id: conv.id } });
        }
        await agent_conversations.destroy({ where });

        res.status(200).send({ message: 'Conversation deleted' });
    } catch (error) {
        console.error('Error deleting conversation:', error);
        res.status(500).send({ message: error.message });
    }
};

aiTools.summarizeConversation = async (req, res) => {
    const AIService = (await import('../services/AIService.mjs')).default;
    const { messages } = req.body;

    if (!messages || !Array.isArray(messages) || messages.length === 0) {
        return res.status(400).send({ message: 'Messages array is required.' });
    }

    try {
        const transcript = messages.map(m =>
            `${m.role === 'user' ? 'User' : 'Assistant'}: ${m.content}`
        ).join('\n');

        const summaryMessages = [
            { role: 'system', content: 'Summarize the key points of this conversation concisely in 2-3 sentences. Focus on what was asked, what data was retrieved, and the main conclusions. Use past tense. Omit greetings and pleasantries.' },
            { role: 'user', content: `Summarize this conversation:\n\n${transcript}` }
        ];

        const schoolId = req.body.school_id || null
        const response = await AIService.chatDirect(summaryMessages, { owner_id: req.user?.owner_id, school_id: schoolId, user_id: req.user?.id, purpose: 'conversation_summary' });
        const summary = response.replace(/^["']|["']$/g, '').trim();

        res.status(200).send({ summary });
    } catch (error) {
        console.error('Error summarizing conversation:', error);
        res.status(200).send({ summary: '' });
    }
};

aiTools.generateConversationTitle = async (req, res) => {
    const AIService = (await import('../services/AIService.mjs')).default;
    const { messages } = req.body;

    if (!messages || !Array.isArray(messages) || messages.length === 0) {
        return res.status(400).send({ message: 'Messages array is required.' });
    }

    try {
        const userMsg = messages.find(m => m.role === 'user');
        const text = userMsg?.content || messages[0]?.content || 'Chat';

        const titleMessages = [
            { role: 'system', content: 'You generate short, concise conversation titles (max 6 words). Respond with ONLY the title, no quotes, no punctuation, no explanation.' },
            { role: 'user', content: `Generate a short title (max 6 words) for a conversation that starts with: "${text}"` }
        ];

        const schoolId = req.body.school_id || null
        const response = await AIService.chatDirect(titleMessages, { owner_id: req.user?.owner_id, school_id: schoolId, user_id: req.user?.id, purpose: 'title_generation' });
        const title = response.replace(/["']/g, '').trim().substring(0, 100);

        res.status(200).send({ title });
    } catch (error) {
        console.error('Error generating title:', error);
        const fallback = messages.find(m => m.role === 'user')?.content?.substring(0, 50) || 'Chat';
        res.status(200).send({ title: fallback });
    }
};

const { ai_usages, users, subscription_plans, subscription_features, subscription_plan_features } = require('../models')
const { Op } = require('sequelize')

aiTools.usageStats = async (req, res) => {
    try {
        const ownerId = req.user?.owner_id
        if (!ownerId) {
            return res.status(200).json({ calls_used: 0, calls_limit: null, tokens_used: 0, tokens_limit: null, purpose_breakdown: [], user_breakdown: [], daily_breakdown: [], period_start: null, period_end: null })
        }

        const sub = req.user?.subscription
        if (!sub) {
            return res.status(200).json({ calls_used: 0, calls_limit: null, tokens_used: 0, tokens_limit: null, purpose_breakdown: [], user_breakdown: [], daily_breakdown: [], period_start: null, period_end: null })
        }

        const now = new Date()
        const periodStart = new Date(now.getFullYear(), now.getMonth(), 1)
        const periodEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999)

        const featureRows = await subscription_plan_features.findAll({
            where: { plan_id: sub.plan.id },
            include: [{
                model: subscription_features,
                where: { name: { [Op.in]: ['ai_chat', 'ai_tokens'] } }
            }]
        })

        const chatLimitRow = featureRows.find(r => r.subscription_feature?.name === 'ai_chat')
        const tokenLimitRow = featureRows.find(r => r.subscription_feature?.name === 'ai_tokens')

        const studentCount = sub.plan.max_students || 1

        const callsLimit = chatLimitRow?.maxAllowed != null ? chatLimitRow.maxAllowed * studentCount : null
        const tokensLimit = tokenLimitRow?.maxAllowed != null ? tokenLimitRow.maxAllowed * studentCount : null

        const totals = await ai_usages.findOne({
            attributes: [
                [require('sequelize').fn('COUNT', require('sequelize').col('id')), 'calls_used'],
                [require('sequelize').fn('COALESCE', require('sequelize').fn('SUM', require('sequelize').col('total_tokens')), 0), 'tokens_used']
            ],
            where: {
                owner_id: ownerId,
                createdAt: { [Op.gte]: periodStart }
            },
            raw: true
        })

        const purposeBreakdown = await ai_usages.findAll({
            attributes: [
                'purpose',
                [require('sequelize').fn('COUNT', require('sequelize').col('id')), 'calls'],
                [require('sequelize').fn('COALESCE', require('sequelize').fn('SUM', require('sequelize').col('total_tokens')), 0), 'tokens']
            ],
            where: {
                owner_id: ownerId,
                createdAt: { [Op.gte]: periodStart }
            },
            group: ['purpose'],
            raw: true
        })

        const userBreakdown = await ai_usages.findAll({
            attributes: [
                'user_id',
                [require('sequelize').fn('COUNT', require('sequelize').col('id')), 'calls'],
                [require('sequelize').fn('COALESCE', require('sequelize').fn('SUM', require('sequelize').col('total_tokens')), 0), 'tokens']
            ],
            where: {
                owner_id: ownerId,
                user_id: { [Op.ne]: null },
                createdAt: { [Op.gte]: periodStart }
            },
            group: ['user_id'],
            raw: true
        })

        const userIds = userBreakdown.map(r => r.user_id).filter(Boolean)
        const userMap = {}
        if (userIds.length > 0) {
            const found = await users.findAll({
                where: { id: userIds },
                attributes: ['id', 'name'],
                raw: true
            })
            found.forEach(u => { userMap[u.id] = u.name })
        }

        const dailyBreakdown = await ai_usages.findAll({
            attributes: [
                [require('sequelize').fn('DATE', require('sequelize').col('createdAt')), 'date'],
                [require('sequelize').fn('COUNT', require('sequelize').col('id')), 'calls'],
                [require('sequelize').fn('COALESCE', require('sequelize').fn('SUM', require('sequelize').col('total_tokens')), 0), 'tokens']
            ],
            where: {
                owner_id: ownerId,
                createdAt: { [Op.gte]: periodStart }
            },
            group: [require('sequelize').fn('DATE', require('sequelize').col('createdAt'))],
            order: [[require('sequelize').fn('DATE', require('sequelize').col('createdAt')), 'ASC']],
            raw: true
        })

        res.status(200).json({
            calls_used: parseInt(totals?.calls_used || 0),
            calls_limit: callsLimit,
            tokens_used: parseInt(totals?.tokens_used || 0),
            tokens_limit: tokensLimit,
            student_count: studentCount,
            plan_name: sub.plan.name,
            purpose_breakdown: purposeBreakdown.map(r => ({
                purpose: r.purpose || 'unknown',
                calls: parseInt(r.calls || 0),
                tokens: parseInt(r.tokens || 0)
            })),
            user_breakdown: userBreakdown
                .filter(r => r.user_id)
                .map(r => ({
                    user_id: r.user_id,
                    user_name: userMap[r.user_id] || `User #${r.user_id}`,
                    calls: parseInt(r.calls || 0),
                    tokens: parseInt(r.tokens || 0)
                })),
            daily_breakdown: dailyBreakdown.map(r => ({
                date: r.date,
                calls: parseInt(r.calls || 0),
                tokens: parseInt(r.tokens || 0)
            })),
            period_start: periodStart.toISOString(),
            period_end: periodEnd.toISOString()
        })
    } catch (err) {
        console.error('usageStats error:', err)
        res.status(200).json({ calls_used: 0, calls_limit: null, tokens_used: 0, tokens_limit: null, purpose_breakdown: [], user_breakdown: [], daily_breakdown: [], period_start: null, period_end: null })
    }
};

aiTools.transcribe = async (req, res) => {
    const audioService = require('../services/audioService');
    const { provider } = req.body;

    if (!req.file) {
        const error = new Error('Audio file is required');
        error.status = 400;
        throw error;
    }

    const text = await audioService.transcribe(req.file.buffer, {
        provider: provider || 'aethexAI',
        filename: req.file.originalname || 'audio.webm',
        mimeType: req.file.mimetype || 'audio/webm'
    });

    res.json({ text });
};

aiTools.tts = async (req, res) => {
    const audioService = require('../services/audioService');
    const { text, provider, voice } = req.body;

    if (!text || !text.trim()) {
        const error = new Error('Text is required');
        error.status = 400;
        throw error;
    }

    const audioStream = await audioService.synthesize(text, {
        provider: provider || 'openai',
        voice
    });

    res.set({
        'Content-Type': 'audio/mpeg',
        'Transfer-Encoding': 'chunked',
        'Cache-Control': 'no-cache'
    });

    audioStream.pipe(res);
};

aiTools.ttsStream = async (req, res) => {
    const audioService = require('../services/audioService');
    const { text, voice } = req.body;

    if (!text || !text.trim()) {
        res.status(400).send({ message: 'Text is required' });
        return;
    }

    try {
        const audioStream = await audioService.synthesizeStream(text, { voice });

        res.set({
            'Content-Type': 'audio/L16; rate=24000; channels=1',
            'Transfer-Encoding': 'chunked',
            'Cache-Control': 'no-cache'
        });

        audioStream.pipe(res);
    } catch (err) {
        console.error('TTS stream error:', err);
        res.status(500).send({ message: err.message || 'TTS stream failed' });
    }
};

aiTools.audioProviders = async (req, res) => {
    const audioService = require('../services/audioService');
    res.json({
        stt: audioService.SUPPORTED_STT,
        tts: audioService.SUPPORTED_TTS
    });
};

// Public AI model/voice endpoints (for agent settings)
aiTools.listModels = async (req, res) => {
    const { ai_models } = require('../models');
    const models = await ai_models.findAll({ where: { active: true } });
    res.status(200).json(models);
};

aiTools.listVoices = async (req, res) => {
    const { ai_voices } = require('../models');
    const { model_id, nationality, active_model } = req.query;
    const where = { active: true };
    if (model_id) where.ai_model_id = parseInt(model_id);
    if (nationality) where.nationality = nationality;
    const include = [{ model: require('../models').ai_models, as: 'model', attributes: ['id', 'name', 'provider'] }];
    if (active_model === 'true') {
        include[0].where = { active: true };
        include[0].required = true;
    }
    const voices = await ai_voices.findAll({ where, include });
    res.status(200).json(voices);
};

module.exports = aiTools;