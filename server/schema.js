import { z } from "zod";

const nivelImpacto = z.enum(["ninguno", "leve", "moderado", "alto"]);

const efectoHendersonSchema = z.object({
  necesidad_numero: z
    .number()
    .int()
    .min(1)
    .max(14)
    .describe("Numero (1-14) de la necesidad de Virginia Henderson afectada"),
  necesidad_nombre: z
    .string()
    .describe("Nombre exacto de la necesidad de Henderson, tal como aparece en la lista dada"),
  efecto: z
    .string()
    .describe("Como esta indicacion altera o condiciona esa necesidad en el paciente"),
  monitoreo_o_solucion: z
    .string()
    .describe(
      "Que debe monitorear o hacer el equipo de enfermeria para vigilar o resolver la alteracion de esa necesidad",
    ),
});

const indicacionSchema = z.object({
  texto_original: z
    .string()
    .describe("Transcripcion literal de la indicacion tal como aparece en la imagen"),
  medicamento_o_indicacion: z
    .string()
    .describe("Nombre del medicamento, procedimiento o indicacion identificada"),
  dosis: z.string().nullable().describe("Dosis indicada, o null si no se especifica"),
  via: z.string().nullable().describe("Via de administracion, o null si no se especifica"),
  frecuencia: z.string().nullable().describe("Frecuencia u horario, o null si no se especifica"),
  descripcion: z
    .string()
    .describe("Descripcion clara en lenguaje clinico de que es y para que se usa esta indicacion"),
  efecto_autonomia: z.object({
    nivel_impacto: nivelImpacto,
    detalle: z
      .string()
      .describe("Explicacion de como esta indicacion afecta la autonomia/independencia del paciente"),
  }),
  riesgo_caidas: z.object({
    presenta_riesgo: z.boolean(),
    nivel: z.enum(["ninguno", "bajo", "moderado", "alto"]),
    justificacion: z
      .string()
      .describe("Motivo clinico del nivel de riesgo de caidas asignado (sedacion, hipotension, mareo, restriccion de movilidad, etc.)"),
  }),
  necesidades_henderson_afectadas: z
    .array(efectoHendersonSchema)
    .describe("Solo las necesidades de Henderson que esta indicacion afecta de forma relevante; puede ser un arreglo vacio"),
});

export const analisisIndicacionesSchema = z.object({
  es_imagen_valida: z
    .boolean()
    .describe("false si la imagen no contiene indicaciones medicas legibles"),
  motivo_no_valida: z
    .string()
    .nullable()
    .describe("Si es_imagen_valida es false, explica por que (imagen borrosa, no es una indicacion medica, etc.)"),
  resumen_general: z
    .string()
    .describe("Resumen breve del cuadro de indicaciones y su impacto conjunto en el paciente"),
  riesgo_caidas_global: z
    .enum(["ninguno", "bajo", "moderado", "alto"])
    .describe("Nivel de riesgo de caidas combinado considerando todas las indicaciones juntas"),
  riesgo_caidas_global_justificacion: z.string(),
  indicaciones: z.array(indicacionSchema),
});
