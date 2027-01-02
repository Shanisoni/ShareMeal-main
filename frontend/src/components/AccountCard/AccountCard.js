import classes from './accountCard.module.css';

/** The card of the account pages. below: a link under the card. */
export default function AccountCard({ title, text, below, children }) {
  return (
    <div className={classes.layout}>
      <div className={classes.card}>
        <img src="/images/logo.svg" alt="" width="54" height="50" />
        <h1>{title}</h1>
        <p className={classes.text}>{text}</p>
        {children}
      </div>
      {below && <p className={classes.below}>{below}</p>}
    </div>
  );
}
