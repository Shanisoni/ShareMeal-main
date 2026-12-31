import Icon from '../Icon/Icon';
import classes from './home.module.css';

const QUESTIONS = [
  {
    question: 'How do I share food?',
    answer:
      'Log in and press Donate food. You need a photo and a few details, like your area and how many portions there are.',
  },
  {
    question: 'Do I have to pay for a meal?',
    answer:
      "If it says Free, you pay nothing. Some donors ask for money, and you'll see the price before you order.",
  },
  {
    question: 'How do I get the food?',
    answer:
      "Once you order, we show you the donor's name and email. Write to them and fix a time to pick it up.",
  },
  {
    question: 'Who can see my contact details?',
    answer:
      "Other visitors can't. When you order, the donor gets your name, address and email, and you get their name and email.",
  },
  {
    question: 'Can I change or remove food I have listed?',
    answer: 'Yes. Go to Dashboard, open My food, and edit or delete it there.',
  },
];

export default function FaqSection() {
  return (
    <section className={`${classes.section} ${classes.faq}`}>
      <h2 className={classes.heading}>FAQ</h2>
      <div>
        {QUESTIONS.map(({ question, answer }) => (
          <details key={question} name="faq" className={classes.question}>
            <summary>
              {question}
              <Icon name="open" size="md" />
            </summary>
            <p>{answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
