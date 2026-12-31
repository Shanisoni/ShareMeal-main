import backgroundImage from '../../images/bg.jpg';
import Button from '../Button/Button';
import classes from './home.module.css';

export default function HeroSection() {
  return (
    <section
      className={classes.hero}
      style={{ backgroundImage: `url(${backgroundImage})` }}
    >
      <div className={classes.heroInner}>
        <div className={classes.heroText}>
          <h1>Share Meal</h1>
          <p className={classes.tagline}>
            Cooked too much? Give it to someone nearby.
          </p>
          <p className={classes.lead}>
            Put your extra food on ShareMeal and people near you can pick it up.
            Looking for a meal? See what others are sharing.
          </p>
          <div className={classes.heroButtons}>
            <Button to="/admin/addFood" text="Donate food" />
            <Button to="/homepage" text="Find food" variant="outline" />
          </div>
        </div>
        <img
          className={classes.heroImage}
          alt="Two neighbours sharing a bowl of hot food"
          src="/images/hero.svg"
          width="440"
          height="402"
        />
      </div>
    </section>
  );
}
