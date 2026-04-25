import { useTranslation } from 'react-i18next';
import { useParams, Link } from 'react-router-dom';

const demoSectionsMap: Record<string, string[]> = {
  '1': ['notePicker', 'pianoKeyboard', 'octaveExplorer', 'synthSelector'],
  '2': ['scaleBuilder', 'modeCarousel', 'parallelExplorer', 'fitnessScoring'],
  '3': ['intervalCalculator', 'chordBuilder', 'inversionExplorer', 'voicingComparator', 'chordIdentifier', 'earTraining'],
  '4': ['keyExplorer', 'progressionPlayer', 'romanNumeralBuilder', 'secondaryDominantFinder', 'modulationVisualizer', 'keyDetection'],
  '5': ['timeSignatureSelector', 'rhythmBuilder', 'drumPatternBrowser', 'scoreEditor', 'fretboardExplorer', 'exportTool'],
};

export default function GroupDemo() {
  const { groupId } = useParams<{ groupId: string }>();
  const { t } = useTranslation();

  const sections = groupId ? demoSectionsMap[groupId] : [];

  return (
    <div className="max-w-3xl mx-auto">
      <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-8">
        {t(`group${groupId}.demo.title`)}
      </h1>

      <div className="space-y-6">
        {sections.map((section) => (
          <div
            key={section}
            className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-sm border border-gray-100 dark:border-gray-700"
          >
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
              {t(`group${groupId}.demo.${section}`)}
            </h2>
            <p className="text-sm text-gray-400 dark:text-gray-500 italic">
              Interactive demo coming soon
            </p>
          </div>
        ))}
      </div>

      <div className="mt-8 flex gap-4">
        <Link
          to={`/group/${groupId}/intro`}
          className="px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-200 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
        >
          ← {t(`groups.${groupId}.intro`)}
        </Link>
        <Link
          to={`/group/${groupId}/quiz`}
          className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
        >
          {t(`groups.${groupId}.quiz`)} →
        </Link>
      </div>
    </div>
  );
}
