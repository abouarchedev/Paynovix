import { translate, translateNotice } from '../../i18n/language.js'
import { useId } from 'react'
import { Bell } from 'lucide-react'
import { Dropdown } from '../common/Dropdown.jsx'
import { Empty } from '../common/Empty.jsx'
import { IconButton } from '../common/IconButton.jsx'
import { useFinance } from '../../hooks/useFinance.js'
import { dateLabel } from '../../utils/dates.js'

export function NotificationDropdown({ notices }) {
  const unreadId = useId()
  const { data, settingsChange } = useFinance()
  const seen = data.settings.lastNoticeId
  const unread = notices.length > 0 && notices[0].id !== seen
  return (
    <Dropdown
      panelClass="notifications"
      onOpen={() => {
        if (unread) settingsChange({ lastNoticeId: notices[0].id })
      }}
      trigger={(props) => (
        <span className="notification-trigger">
          <IconButton
            icon={Bell}
            label={translate('Notifications')}
            className="notification-button"
            aria-describedby={unread ? unreadId : undefined}
            {...props}
          />
          {unread && (
            <span className="notification-dot">
              <span id={unreadId} className="visually-hidden">
                {translate('Nouvelles notifications')}
              </span>
            </span>
          )}
        </span>
      )}
    >
      {() => (
        <>
          <h2>{translate('Notifications')}</h2>
          {notices.length ? (
            <ul className="notification-feed">
              {notices.map((notice) => (
                <li className="notice" key={notice.id}>
                  <Bell size={16} aria-hidden="true" />
                  <div>
                    {translateNotice(notice.text)}
                    <small>{dateLabel(notice.stamp)}</small>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <Empty
              title={translate('Vous êtes à jour')}
              text={translate('Les événements financiers apparaîtront ici.')}
            />
          )}
        </>
      )}
    </Dropdown>
  )
}
