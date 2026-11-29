import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const Input = z.object({
  locale: z.string().max(10),
  messages: z
    .array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().min(1).max(2000) }))
    .max(20),
});

export const askAssistant = createServerFn({ method: "POST" })
  .validator((d) => Input.parse(d))
  .handler(async ({ data }) => {
    if (data.messages.length === 0) {
      return {
        reply: "Hi! Ask me about Roberto's projects, experience, or skills.",
        error: null as string | null,
      };
    }

    const latestMessage = data.messages.at(-1)?.content ?? "";
    const instantReply = profileFallback(latestMessage);

    if (instantReply) {
      return { reply: instantReply, error: null as string | null };
    }

    const ollamaUrl = process.env["OLLAMA_URL"] ?? "http://127.0.0.1:11434";
    const ollamaModel = process.env["OLLAMA_MODEL"] ?? "mistral:7b";
    const mistralApiKey = process.env["MISTRAL_API_KEY"];
    const mistralModel = process.env["MISTRAL_MODEL"] ?? "mistral-small-latest";

    try {
      const { SYSTEM } = await import("./assistant.server");

      if (mistralApiKey) {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 30_000);

        try {
          const response = await fetch("https://api.mistral.ai/v1/chat/completions", {
            method: "POST",
            headers: {
              Authorization: `Bearer ${mistralApiKey}`,
              "Content-Type": "application/json",
            },
            signal: controller.signal,
            body: JSON.stringify({
              model: mistralModel,
              messages: [
                { role: "system", content: `${SYSTEM}\nVisitor locale: ${data.locale}` },
                ...data.messages,
              ],
              temperature: 0.3,
              max_tokens: 400,
            }),
          });

          if (response.ok) {
            const result = (await response.json()) as {
              choices?: Array<{ message?: { content?: string } }>;
            };
            const reply = result.choices?.[0]?.message?.content?.trim();
            if (reply) return { reply, error: null as string | null };
          } else {
            const detail = await response.text();
            console.error("Mistral request failed", response.status, detail);
          }
        } catch (error) {
          console.error("Mistral connection failed", error);
        } finally {
          clearTimeout(timeout);
        }
      }

      const ollamaController = new AbortController();
      const ollamaTimeout = setTimeout(() => ollamaController.abort(), 30_000);

      try {
        const response = await fetch(`${ollamaUrl.replace(/\/$/, "")}/api/chat`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal: ollamaController.signal,
          body: JSON.stringify({
            model: ollamaModel,
            stream: false,
            messages: [
              { role: "system", content: `${SYSTEM}\nVisitor locale: ${data.locale}` },
              ...data.messages,
            ],
            options: { temperature: 0.3, num_predict: 400 },
          }),
        });

        if (response.ok) {
          const result = (await response.json()) as {
            message?: { content?: string };
          };
          const reply = result.message?.content?.trim();
          if (reply) return { reply, error: null as string | null };
        }
      } catch (error) {
        console.error("Ollama connection failed", error);
      } finally {
        clearTimeout(ollamaTimeout);
      }

      return { reply: null, error: "assistant_unavailable" as string | null };
    } catch (error) {
      console.error("Assistant server failed", error);
      return { reply: null, error: "assistant_unavailable" as string | null };
    }
  });

function profileFallback(message: string): string | null {
  const text = message.toLowerCase();

  if (/stud(y|ies|ied)|education|formación|estudi|educación/.test(text)) {
    return "Roberto tiene estudios en Desarrollo Cloud, Desarrollo Frontend, Desarrollo Back-end y una Licenciatura en Administración de Empresas con énfasis en Finanzas y Economía.";
  }
  if (/cloud|kubernetes|docker|aws|terraform|devops/.test(text)) {
    return "Roberto trabaja con AWS, Docker, Kubernetes, Terraform, CI/CD e infraestructura como código.";
  }
  if (/frontend|react|vue|angular|typescript|javascript/.test(text)) {
    return "Roberto trabaja con React, Vue.js, Angular, TypeScript, JavaScript, HTML, CSS y Tailwind CSS.";
  }
  if (/backend|back-end|api|java|node|\.net|python/.test(text)) {
    return "Roberto trabaja con Node.js, C#, ASP.NET Core, Java, Spring Boot, Python, Flask y APIs REST.";
  }
  if (/project|projectos|proyectos|github/.test(text)) {
    return "Sus proyectos incluyen Sentinel, aplicaciones contenerizadas, Kubernetes en AWS EKS y varias aplicaciones web y móviles.";
  }
  if (/experience|experiencia|work|trabajo|job|empleo/.test(text)) {
    return "Su experiencia incluye desarrollo frontend en Onify, además de roles comerciales y de gestión en Chile y desarrollo freelance desde 2026.";
  }
  if (/contact|contacto|email|correo/.test(text)) {
    return "Puedes contactar a Roberto por roberto.carcamo@live.cl o mediante el formulario de contacto de esta página.";
  }

  return null;
}
