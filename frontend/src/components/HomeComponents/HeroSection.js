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
          <p className={classes.tagline}>Connecting Hearts Through Meals</p>
          <p className={classes.lead}>
            Join ShareMeal to connect surplus food with those in need.
            Individuals and organizations alike can easily share and collect
            meals, helping to reduce food waste and support the community.
          </p>
          <div className={classes.heroButtons}>
            <Button
              to="/admin/addFood"
              text="Donate"
              icon="donate"
              variant="primary"
            />
            <Button
              to="/homepage"
              text="Collect"
              icon="collect"
              variant="highlight"
            />
          </div>
        </div>
        <img
          className={classes.heroImage}
          alt="Two people filling a jar with hearts"
          src="https://res.cloudinary.com/dl7e8qndf/image/upload/f_auto,q_auto,w_1000/v1739971834/Charity-cuate_lkklps.png"
          width="500"
          height="500"
        />
      </div>
    </section>
  );
}
