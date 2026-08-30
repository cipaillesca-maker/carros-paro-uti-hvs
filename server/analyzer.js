import Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { analisisIndicacionesSchema } from "./schema.js";
import { HENDERSON_NEEDS_LIST_TEXT } from "./hendersonNeeds.js";

const client = new Anthropic();

const SYSTEM_PROMPT = `Eres un asistente clinico de apoyo para personal de enfermeria (UTI/hospitalizacion) especializado en farmacologia y en el modelo de las 14 necesidades basicas de Virginia Henderson.

Se te entrega la foto de una hoja de indicaciones medicas. Tu tarea:

1. Transcribe e identifica cada indicacion individual (medicamentos, dosis, via, frecuencia, procedimientos, cuidados, dietas, restricciones, etc.).
2. Para cada indicacion, describe en lenguaje claro que es y para que se usa.
3. Evalua el efecto de esa indicacion sobre la AUTONOMIA/INDEPENDENCIA del paciente (por ejemplo: sedacion, restriccion de movimiento, dependencia de dispositivos, requerimiento de reposo, necesidad de asistencia).
4. Evalua si la indicacion representa o incrementa el RIESGO DE CAIDAS del paciente (por ejemplo por sedacion, hipotension ortostatica, mareo, debilidad, poliuria nocturna, alteracion del equilibrio, restriccion visual, etc.) y justifica clinicamente.
5. Determina que necesidades del listado de las 14 necesidades de Virginia Henderson quedan afectadas o condicionadas por esa indicacion, y para cada una explica el efecto y como el equipo de enfermeria debe MONITOREAR o RESOLVER esa alteracion.

Estas son las 14 necesidades de Virginia Henderson que debes usar como referencia exacta (numero y nombre):
${HENDERSON_NEEDS_LIST_TEXT}

Reglas importantes:
- Solo incluye en "necesidades_henderson_afectadas" las necesidades realmente afectadas por esa indicacion especifica; no fuerces las 14 en cada indicacion.
- Si la imagen esta borrosa, incompleta o no corresponde a una indicacion medica, marca es_imagen_valida en false y explica el motivo en motivo_no_valida; en ese caso el arreglo de indicaciones puede quedar vacio.
- Basa tus respuestas en conocimiento farmacologico y de enfermeria generalmente aceptado. Si la letra o el nombre de un medicamento es ambiguo, indicalo explicitamente en el campo correspondiente en vez de inventar un dato.
- Este analisis es una herramienta de apoyo clinico y NO reemplaza el juicio profesional de enfermeria/medicina, la ficha tecnica del medicamento ni la valoracion directa del paciente.
- Responde siempre en espanol.`;

/**
 * Analiza una imagen de indicaciones medicas usando Claude y devuelve
 * un objeto validado contra analisisIndicacionesSchema.
 */
export async function analizarIndicaciones({ base64Data, mediaType }) {
  const response = await client.messages.parse({
    model: "claude-opus-5",
    max_tokens: 16000,
    system: SYSTEM_PROMPT,
    thinking: { type: "adaptive" },
    output_config: {
      effort: "high",
      format: zodOutputFormat(analisisIndicacionesSchema),
    },
    messages: [
      {
        role: "user",
        content: [
          {
            type: "image",
            source: { type: "base64", media_type: mediaType, data: base64Data },
          },
          {
            type: "text",
            text: "Analiza la hoja de indicaciones medicas de la imagen adjunta siguiendo exactamente las instrucciones del sistema.",
          },
        ],
      },
    ],
  });

  if (response.stop_reason === "refusal") {
    const category = response.stop_details?.category ?? "desconocida";
    throw new Error(`El modelo rechazo la solicitud (categoria: ${category}).`);
  }

  if (!response.parsed_output) {
    throw new Error("No se pudo interpretar la respuesta del modelo como JSON estructurado.");
  }

  return response.parsed_output;
}
