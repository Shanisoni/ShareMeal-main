import FeatureSection from '../../components/HomeComponents/FeatureSection';
import TeamSection from '../../components/HomeComponents/TeamSection';
import Title from '../../components/Title/Title';
import page from '../../styles/page.module.css';
import classes from './about.module.css';

export default function AboutPage() {
  return (
    <>
      <div className={`${page.page} ${classes.intro}`}>
        <Title title="About ShareMeal" />
        <p>
          Most of us have thrown away good food at some point. ShareMeal is for
          the day you cook too much, or have food left after a party. Put it
          here and someone nearby can have it.
        </p>
      </div>
      <FeatureSection />
      <TeamSection />
    </>
  );
}
