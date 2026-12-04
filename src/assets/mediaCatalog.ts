import type { ProjectCategory } from '../services/firestoreData';

/**
 * Catálogo centralizado das fotografias editoriais geradas para a ONG CAINE
 * e mapeamento seguro para projetos e seções institucionais.
 */
export const EDITORIAL_MEDIA = {
  heroAcolhimento: '/src/assets/images/hero_caine_acolhimento_1796416783007.jpg',
  bodyboardingBeach: '/src/assets/images/project_bodyboarding_beach_1796416783058.jpg',
  futsalInclusivo: '/src/assets/images/project_futsal_inclusivo_1796416784151.jpg',
  expoteaSensory: '/src/assets/images/project_expotea_sensory_1796416783939.jpg',
  founderCare: '/src/assets/images/founder_story_care_1796416783755.jpg',
} as const;

// Resolve a imagem editorial mais adequada quando o documento do Firestore não traz foto própria
export function resolveProjectPhoto(projectId?: string, category?: ProjectCategory): string | undefined {
  if (projectId === 'bodyboarding-inclusivo') return EDITORIAL_MEDIA.bodyboardingBeach;
  if (projectId === 'futsal-inclusivo' || projectId === 'futsal-down') return EDITORIAL_MEDIA.futsalInclusivo;
  if (projectId === 'expotea' || projectId === 'caminhada-do-autismo') return EDITORIAL_MEDIA.expoteaSensory;
  if (category === 'esporte_inclusivo') return EDITORIAL_MEDIA.futsalInclusivo;
  if (category === 'neurodiversidade' || category === 'educacao') return EDITORIAL_MEDIA.expoteaSensory;
  if (category === 'comunitario' || category === 'saude') return EDITORIAL_MEDIA.founderCare;
  return undefined;
}
