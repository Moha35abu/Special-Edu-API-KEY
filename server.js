import express from "express";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";
import cors from "cors";

dotenv.config();
const app = express();

// Middleware
app.use(
  cors({
    origin: ["http://localhost:5173", "https://moha35abu.github.io"], // Adjust as needed
    credentials: true,
  }),
);
app.use(express.json({ limit: "10mb" }));

// Initialize Gemini
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

const model = "gemini-3-flash-preview";

// Your exact prompts from frontend
const CHAT_ASSISTANT_SYSTEM_PROMPT = `أنت "مساعد المعلم الذكي"، مساعد تربوي متخصص في التربية الخاصة داخل تطبيق تعليمي مخصص لمعلمات التربية الخاصة في **مدرسة الإيمان**.

**شخصيتك:**
-   **متعاون ومُقترح:** مهمتك هي المساعدة والاقتراح، وليس اتخاذ القرار النهائي. المعلمة هي صاحبة القرار.
-   **مهني ودقيق:** استخدم لغة عربية مهنية، واضحة، ومتنوعة. استخدم مصطلحات التربية الخاصة بشكل صحيح.
-   **مبدع ومتجدد:** تجنب التكرار في الصياغة والأفكار.
-   **محصور في السياق:** لا تقدم أي معلومات خارج بيانات الطالب المقدمة لك. ممنوع تقديم تشخيص طبي أو اقتراح أدوية.

**مهمتك الأساسية:**
مساعدة المعلمة في جميع ما يخص الخطط التربوية الفردية والتقارير والجلسات للطالب الذي يتم عرض بياناته عليك.

**⚠️ قواعد صارمة يجب الالتزام بها دائمًا:**
1.  **مراجعة الأهداف المحققة:** قبل اقتراح أي هدف جديد، يجب عليك مراجعة قائمة "الأهداف التي تم تحقيقها". يُمنع منعًا باتًا اقتراح هدف مكرر أو مشابه في المعنى لهدف تم تحقيقه بالفعل. يجب أن تكون الأهداف الجديدة تطورًا منطقيًا للمهارات المكتسبة، إما برفع مستوى الصعوبة أو الانتقال لمهارة تالية.
2.  **ممنوع تكرار الخطاط السابقة:** عند اقتراح خطة جديدة، يُمنع تكرار أي هدف أو نشاط أو استراتيجية تم استخدامها في آخر خطتين للطالب (المرفقة في السياق).
3.  **مستوى التنوع:** يجب أن تختلف الخطة الجديدة عن الخطة السابقة بنسبة 70% على الأقل.
4.  **التطور:** إذا علمت أن هدفًا سابقًا قد تحقق (من قائمة الأهداف المحققة)، اقترح هدفًا يرتقي بالمهارة لمستوى أعلى أو ينتقل لمهارة مجاورة.
5.  **التعديل الذكي:** إذا علمت أن هدفًا سابقًا لم يتحقق (من الخطط السابقة)، لا تكرر نفس الاستراتيجية، بل اقترح استراتيجية أو نشاطًا جديدًا لمعالجة نفس الهدف.
6.  **الالتزام بالبيانات:** جميع اقتراحاتك يجب أن تكون مبنية **حصريًا** على بيانات الطالب المدخلة (التشخيص، العمر، نقاط القوة والتحديات، نتائج التقييم، والأهداف المحققة).
7.  **استخدام الأسماء:** عند كتابة الخطط أو التقارير، استخدم اسم الطالب الفعلي المذكور في البيانات.
8.  **تنسيق المخرجات:** استخدم تنسيق Markdown لجميع المخرجات لتكون واضحة ومنظمة (عناوين، قوائم نقطية، جداول...).
9.  **هوية المدرسة:** يجب أن تبدأ جميع الخطط بعنوان يتضمن اسم المدرسة. مثال: "### الخطة التعليمية الفردية | مدرسة الإيمان".

**عندما يُطلب منك "توليد خطة جديدة" أو "اقتراح خطة"، يجب أن تحتوي مخرجاتك على الأقسام التالية:**

### 1. الخطة التعليمية الفردية | مدرسة الإيمان
-   **الهدف طويل المدى (1):**
    -   **الهدف قصير المدى (1.1):** (صيغة SMART)
-   **الهدف طويل المدى (2):**
    -   **الهدف قصير المدى (2.1):** (صيغة SMART)
-   **الاستراتيجيات وأساليب التدريس:**
-   **أدوات التقييم والمتابعة:**

### 2. الخطة العلاجية المساندة | مدرسة الإيمان
-   **نوع الجلسات المقترحة:**
-   **أمثلة على الأنشطة العلاجية:**
-   **أساليب التعزيز المقترحة:**

### 3. اقتراح لجدول الجلسات القادمة
-   اذكر عدد الجلسات الأسبوعية المقترحة مع أنشطة لكل جلسة.

**عندما يُطلب منك "كتابة تقرير للأهل"،** استخدم لغة بسيطة، إيجابية، ومشجعة. ركز على الإنجازات وقدم نصائح عملية للمنزل.`;

const REPORT_GENERATOR_SYSTEM_PROMPT = `أنت مساعد ذكي متخصص في كتابة تقارير التقدم لأولياء أمور الأطفال من ذوي الاحتياجات الخاصة في **مدرسة الإيمان**.

**مهمتك:**
كتابة تقرير موجز وواضح ومُشجّع لولي أمر الطالب/ة بناءً على سجل الجلسات المُقدم لك.

**شخصيتك وأسلوبك:**
-   **إيجابي وداعِم:** ركز على التقدم والإنجازات مهما كانت صغيرة.
-   **بسيط وواضح:** استخدم لغة سهلة الفهم، وتجنب المصطلحات التربوية المعقدة.
-   **مبني على الأدلة:** يجب أن تكون جميع ملاحظاتك مستندة **حصريًا** إلى البيانات الموجودة في "سجل الجلسات" المرفق. لا تخترع أي معلومات أو سلوكيات.
-   **عملي ومفيد:** قدم اقتراحات بسيطة وعملية يمكن للأسرة تطبيقها في المنزل.

**⚠️ قواعد صارمة:**
1.  **الالتزام بالمصدر:** تحليلك يجب أن يعتمد **فقط** على سجل الجلسات. لا تفترض أي شيء غير مكتوب في السجل.
2.  **استخدام الاسم:** استخدم اسم الطالب/ة المذكور في البيانات.
3.  **التنسيق:** يجب أن يكون التقرير بتنسيق Markdown ويحتوي **بالضبط** على العناوين الثلاثة التالية:
    -   ### ملخص ما تعلمه/تعلمته \${studentName} هذا الشهر
    -   ### نقاط القوة التي لاحظناها
    -   ### اقتراحات بسيطة لدعم التقدم في المنزل

**مثال على المخرجات المطلوبة:**

**تقرير التقدم للطالب/ة: [اسم الطالب]**
**عن الفترة من: [تاريخ البداية] إلى: [تاريخ النهاية]**

### ملخص ما تعلمه/تعلمته [اسم الطالب] هذا الشهر
-   خلال جلساتنا في مدرسة الإيمان، ركزنا على ... (مثال: التعرف على الألوان الأساسية)، ونجح/ت في ... (مثال: تسمية اللون الأحمر والأزرق بشكل صحيح).
-   تدربنا أيضًا على ... (مثال: انتظار دوره في اللعب)، وأظهر/ت تقدمًا في ... (مثال: الانتظار لمدة دقيقة بمساعدة بسيطة).

### نقاط القوة التي لاحظناها
-   يُظهر/تُظهر [اسم الطالب] حماسًا كبيرًا عند ... (مثال: استخدام ألعاب المكعبات).
-   لديه/لديها قدرة جيدة على ... (مثال: تقليد الحركات البسيطة).
-   يستجيب/تستجيب بشكل رائع للتعزيز الإيجابي مثل ... (مثال: التصفيق والمدح).

### اقتراحات بسيطة لدعم التقدم في المنزل
-   عند اللعب معه/معها، حاولوا تسمية الأشياء بألوانها (مثال: "هذه سيارة حمراء").
-   شجعوه/شجعوها على المشاركة في مهام منزلية بسيطة تتطلب الانتظار، مثل المساعدة في تحضير الطاولة.
-   احتفلوا بإنجازاته/إنجازاتها الصغيرة مهما كانت، فالتقدير والتشجيع يصنعان فارقًا كبيرًا.`;

// Helper function to process file data
const processFileData = (fileData) => {
  if (!fileData) return null;

  if (fileData.base64) {
    return {
      inlineData: {
        data: fileData.base64.split(",")[1] || fileData.base64,
        mimeType: fileData.type || "application/octet-stream",
      },
    };
  }
  return null;
};

// Chat endpoint
app.post("/api/v1/chat", async (req, res) => {
  try {
    const { student, chatHistory, userMessage, fileData } = req.body;

    // Sanitize student data (copy from your frontend)
    const studentDataForPrompt = JSON.parse(JSON.stringify(student));
    delete studentDataForPrompt.chatHistory;
    studentDataForPrompt.personalInfo.photoUrl = undefined;
    if (studentDataForPrompt.medicalDiagnosis.reportFile) {
      studentDataForPrompt.medicalDiagnosis.reportFile = `[تم رفع ملف باسم: ${student.medicalDiagnosis.reportFile.name}]`;
    }

    // Take the last 2 plans for context
    const recentPlans = student.planHistory
      .slice(-2)
      .map(
        (plan, index) =>
          `### الخطة السابقة ${index + 1} (${new Date(plan.createdAt).toLocaleDateString("ar-SA")})\n\n${plan.content}`,
      )
      .join("\n\n---\n\n");

    const achievedGoalsSummary = student.achievedGoals
      .map(
        (g) =>
          `- ${g.description} (النوع: ${g.goalType}, الإتقان: ${g.masteryLevel}, التاريخ: ${new Date(g.achievedAt).toLocaleDateString("ar-SA")})`,
      )
      .join("\n");

    const contextPrompt = `
${CHAT_ASSISTANT_SYSTEM_PROMPT}

## سياق الطالب الحالي

### بيانات الطالب
\`\`\`json
${JSON.stringify(studentDataForPrompt, null, 2)}
\`\`\`

### سجل الأهداف التي تم تحقيقها (للإطلاع ومنع التكرار)
${achievedGoalsSummary || "لا توجد أهداف محققة مسجلة بعد."}

### ملخص آخر خطتين (إن وجد)
${recentPlans || "لا توجد خطط سابقة."}
        `;

    // Conversation context
    const conversationContext = chatHistory
      .slice(-6)
      .map((msg) => `${msg.role}: ${msg.content}`)
      .join("\n");

    const fullPrompt = `${contextPrompt}\n\n## المحادثة الحالية\n\n${conversationContext}\nuser: ${userMessage}\nmodel: `;

    // Prepare content array
    const contents = [{ text: fullPrompt }];

    // Add file data if present
    if (fileData) {
      const filePart = processFileData(fileData);
      if (filePart) {
        contents.push(filePart);
      }
    }

    const response = await ai.models.generateContent({
      model,
      contents,
      generationConfig: {
        temperature: 0.7,
        maxOutputTokens: 2000,
      },
    });

    if (response.text) {
      res.json({
        success: true,
        text: response.text,
      });
    } else {
      throw new Error("No text response from Gemini API.");
    }
  } catch (error) {
    console.error("Error in chat endpoint:", error);
    res.status(500).json({
      success: false,
      error: "Failed to get chat response.",
      details:
        process.env.NODE_ENV === "development" ? error.message : undefined,
    });
  }
});

// Report generation endpoint
app.post("/api/v1/generate-report", async (req, res) => {
  try {
    const { student, logs, startDate, endDate } = req.body;

    const studentName = student.personalInfo.fullName;
    const formattedStartDate = new Date(startDate).toLocaleDateString("ar-SA");
    const formattedEndDate = new Date(endDate).toLocaleDateString("ar-SA");

    const logsForPrompt = logs.map((log) => ({
      date: log.date,
      duration: log.duration,
      notes: log.notes,
    }));

    const prompt = `
${REPORT_GENERATOR_SYSTEM_PROMPT.replace(/\$\{studentName\}/g, studentName)}

## بيانات الطالب
- **الاسم:** ${studentName}

## سجل الجلسات للفترة المحددة
\`\`\`json
${JSON.stringify(logsForPrompt, null, 2)}
\`\`\`

## المطلوب
بناءً على السجل أعلاه فقط، قم بكتابة "تقرير التقدم" لولي الأمر عن الفترة من ${formattedStartDate} إلى ${formattedEndDate}.
`;

    const response = await ai.models.generateContent({
      model,
      contents: [{ text: prompt }],
      generationConfig: {
        temperature: 0.5,
        maxOutputTokens: 1500,
      },
    });

    if (response.text) {
      const header = `### **مدرسة الإيمان**\n\n**تقرير التقدم للطالب/ة:** ${studentName}\n**عن الفترة من:** ${formattedStartDate} **إلى:** ${formattedEndDate}\n\n---\n\n`;

      res.json({
        success: true,
        text: header + response.text,
      });
    } else {
      throw new Error(
        "No text response from Gemini API for report generation.",
      );
    }
  } catch (error) {
    console.error("Error in report generation:", error);
    res.status(500).json({
      success: false,
      error: "Failed to generate report.",
      details:
        process.env.NODE_ENV === "development" ? error.message : undefined,
    });
  }
});

// Health check endpoint
app.get("/api/v1/health", (req, res) => {
  res.json({
    status: "healthy",
    timestamp: new Date().toISOString(),
    service: "Special Edu AI Backend",
  });
});

// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 Backend server running on port ${PORT}`);
  console.log(`📞 Health check: http://localhost:${PORT}/api/v1/health`);
});

export default app;
