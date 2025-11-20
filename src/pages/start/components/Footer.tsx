import { Github, Mail, Twitter } from 'lucide-react';
import { IonAlert } from '@ionic/react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

export function Footer() {
  const { t } = useTranslation();
  const [isAlertOpen, setIsAlertOpen] = useState(false);
  const contactEmail = '317980448@qq.com';

  const handleMailClick = () => {
    setIsAlertOpen(true);
  };
  return (
    <footer className="start-footer">
      <div className="start-container start-footer__grid">
        <div>
          <h4>关于博客</h4>
          <p>专注于分享前沿技术知识，探索创新解决方案，与开发者共同成长。</p>
        </div>
        <div>
          <h4>关注我</h4>
          <div className="start-footer__socials">
            <a href="https://gitee.com/nanianchangan"   target="_blank"  rel="noopener noreferrer" aria-label="GitHub">
              <Github size={18} />
            </a>
            <a
              aria-label="Mail"
              role="button"
              tabIndex={0}
              onClick={handleMailClick}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault();
                  handleMailClick();
                }
              }}
            >
              <Mail size={18} />
            </a>
          </div>
        </div>
      </div>

      <IonAlert
        isOpen={isAlertOpen}
        header="邮箱"
        message={`${contactEmail}`}
        buttons={[
          {
            text: '关闭',
            role: 'cancel',
          },
        ]}
        onDidDismiss={() => setIsAlertOpen(false)}
      />

      <div className="start-footer__bottom">
        <p>©2024. {t('login.icpRecord')}</p>
      </div>
    </footer>
  );
}

