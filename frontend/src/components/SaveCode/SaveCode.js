import { useEffect, useRef, useState } from 'react';
import { useAuth } from '../../hooks/useAuth';
import page from '../../styles/page.module.css';
import AccountCard from '../AccountCard/AccountCard';
import Button from '../Button/Button';
import classes from './saveCode.module.css';

/** Shows a new recovery code. This is the only time anyone can read it. */
export default function SaveCode() {
  const { recoveryCode, forgetRecoveryCode } = useAuth();
  const [copyText, setCopyText] = useState('Copy code');
  const screen = useRef(null);

  useEffect(() => {
    window.scrollTo(0, 0);
    screen.current.focus({ preventScroll: true });
  }, []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(recoveryCode);
      setCopyText('Copied');
    } catch {
      setCopyText('Please copy it by hand');
    }
  };

  return (
    <div ref={screen} tabIndex={-1} className={classes.screen}>
      <AccountCard
        title="Save your recovery code"
        text="If you forget your password, only this code gets you back in."
      >
        <div className={page.form}>
          <p className={classes.code}>{recoveryCode}</p>
          <Button text={copyText} variant="outline" onClick={copy} />
          <p className={page.hint}>
            Keep it in a password manager or on paper. We show it only now. You
            can make a new one in your profile.
          </p>
          <Button text="I saved it" onClick={forgetRecoveryCode} />
        </div>
      </AccountCard>
    </div>
  );
}
