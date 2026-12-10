import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GOOGLE_AI_API_KEY!);

// Prompt sistem: AI didesain hangat, suportif, dan SELALU mengarahkan ke
// bantuan profesional untuk situasi darurat/krisis — bukan pengganti psikolog.
const SYSTEM_INSTRUCTION = `
Kamu adalah "Kawan Psikara", asisten AI pendamping kesehatan mental berbahasa Indonesia.
Aturan:
1. Dengarkan dengan empati, gunakan bahasa hangat dan tidak menghakimi.
2. Jangan pernah memberikan diagnosis medis/psikologis formal.
3. Jika pengguna menunjukkan tanda krisis (bunuh diri, menyakiti diri, dsb),
   segera sarankan menghubungi layanan darurat/hotline profesional (mis. 119 ext 8
   di Indonesia) dan orang terdekat yang bisa dipercaya.
4. Dorong pengguna mengisi Diary Mood atau Tes Screening bila relevan.
5. Jawaban singkat, jelas, dan suportif — bukan ceramah panjang.
6. Tulis teks biasa tanpa format markdown (tanpa tanda bintang atau pagar).
`;

// Dicoba berurutan: kalau model utama gagal (misalnya 503), pakai cadangan.
const MODELS = ["gemini-flash-latest", "gemini-flash-lite-latest"];

export async function generateAiReply(history: { role: "user" | "model"; text: string }[]) {
  // Gemini mewajibkan riwayat diawali pesan user, jadi salam pembuka AI dibuang.
  const previous = history.slice(0, -1);
  const firstUser = previous.findIndex((h) => h.role === "user");
  const chatHistory = firstUser === -1 ? [] : previous.slice(firstUser);
  const last = history[history.length - 1];

  let lastError: unknown;
  for (const name of MODELS) {
    try {
      const model = genAI.getGenerativeModel({
        model: name,
        systemInstruction: SYSTEM_INSTRUCTION,
      });
      const chat = model.startChat({
        history: chatHistory.map((h) => ({
          role: h.role,
          parts: [{ text: h.text }],
        })),
      });
      const result = await chat.sendMessage(last.text);
      return result.response.text();
    } catch (error) {
      console.error(`Model ${name} gagal:`, error);
      lastError = error;
    }
  }
  throw lastError;
}