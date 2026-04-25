import { useTranslation } from 'react-i18next';
import { useParams, Link } from 'react-router-dom';

const introContentMap: Record<string, string[]> = {
  '1': ['musicalAlphabet', 'octaves', 'frequency', 'midi', 'solfege', 'enharmonic', 'equalTemperament'],
  '2': ['scaleDefinition', 'majorScale', 'naturalMinor', 'harmonicMinor', 'churchModes', 'scaleDegrees'],
  '3': ['intervalTerminology', 'consonance', 'triads', 'seventhChords', 'inversions'],
  '4': ['keySignatures', 'diatonicChords', 'commonProgressions', 'secondaryDominants', 'borrowedChords', 'relativeAndParallel'],
  '5': ['rhythmFundamentals', 'noteDurations', 'drumPatterns', 'scoreBuilding', 'instruments', 'export'],
};

export default function GroupIntro() {
  const { groupId } = useParams<{ groupId: string }>();
  const { t } = useTranslation();

  const sections = groupId ? introContentMap[groupId] : [];

  return (
    <div className="max-w-3xl mx-auto">
      <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-8">
        {t(`group${groupId}.intro.title`)}
      </h1>

      <div className="space-y-8">
        {sections.map((section) => (
          <section key={section} className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-sm border border-gray-100 dark:border-gray-700">
            <h2 className="text-xl font-semibold text-indigo-700 dark:text-indigo-300 mb-3">
              {t(`group${groupId}.intro.${section}`)}
            </h2>
            <p className="text-gray-600 dark:text-gray-300 leading-relaxed">
              {t(`group${groupId}.intro.${section}Desc`)}
            </p>
          </section>
        ))}
      </div>

      <div className="mt-8 flex gap-4">
        <Link
          to={`/group/${groupId}/demo`}
          className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
        >
          {t('groups.' + groupId + '.demo')} →
        </Link>
        <Link
          to={`/group/${groupId}/quiz`}
          className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
        >
          {t('groups.' + groupId + '.quiz')} →
        </Link>
      </div>
    </div>
  );
}
