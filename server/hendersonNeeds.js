// Las 14 necesidades basicas segun el modelo de Virginia Henderson.
// Se usan para guiar al modelo y para renderizar nombres consistentes en el frontend.
export const HENDERSON_NEEDS = [
  { id: 1, name: "Respirar normalmente" },
  { id: 2, name: "Comer y beber adecuadamente" },
  { id: 3, name: "Eliminar por todas las vias corporales" },
  { id: 4, name: "Moverse y mantener posturas adecuadas" },
  { id: 5, name: "Dormir y descansar" },
  { id: 6, name: "Escoger ropa adecuada, vestirse y desvestirse" },
  { id: 7, name: "Mantener la temperatura corporal dentro de los limites normales" },
  { id: 8, name: "Mantener la higiene corporal y la integridad de la piel" },
  { id: 9, name: "Evitar los peligros ambientales y evitar lesionar a otras personas" },
  { id: 10, name: "Comunicarse con los demas expresando emociones, necesidades y opiniones" },
  { id: 11, name: "Vivir de acuerdo con sus propios valores y creencias" },
  { id: 12, name: "Ocuparse en algo de forma que su labor tenga un sentido de realizacion" },
  { id: 13, name: "Participar en actividades recreativas" },
  { id: 14, name: "Aprender, descubrir o satisfacer la curiosidad que conduce a un desarrollo normal" },
];

export const HENDERSON_NEEDS_LIST_TEXT = HENDERSON_NEEDS.map(
  (n) => `${n.id}. ${n.name}`,
).join("\n");
