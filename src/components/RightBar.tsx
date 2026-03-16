import React from 'react'

function NotifIconBg({ children }: { children: React.ReactNode }) {
  return (
    <svg width="34" height="34" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden style={{flexShrink:0}}>
      <path d="M0 12C0 8.27247 0 6.4087 0.608964 4.93853C1.42092 2.97831 2.97831 1.42092 4.93853 0.608964C6.4087 0 8.27247 0 12 0C15.7275 0 17.5913 0 19.0615 0.608964C21.0217 1.42092 22.5791 2.97831 23.391 4.93853C24 6.4087 24 8.27247 24 12C24 15.7275 24 17.5913 23.391 19.0615C22.5791 21.0217 21.0217 22.5791 19.0615 23.391C17.5913 24 15.7275 24 12 24C8.27247 24 6.4087 24 4.93853 23.391C2.97831 22.5791 1.42092 21.0217 0.608964 19.0615C0 17.5913 0 15.7275 0 12Z" fill="#E6F1FD"/>
      {children}
    </svg>
  )
}

function IconBugFix() {
  return (
    <NotifIconBg>
      <path d="M14.121 9.879a3 3 0 1 0-4.242 4.242A3 3 0 0 0 14.121 9.88zM12 13.5a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3z" fill="black"/>
      <path d="M18.364 7.05a.75.75 0 0 0-1.06-1.06l-1.122 1.12a5.97 5.97 0 0 0-1.432-.676V5.25a.75.75 0 0 0-1.5 0v1.185a5.97 5.97 0 0 0-1.432.676L10.696 5.99a.75.75 0 0 0-1.06 1.06l1.12 1.122A5.97 5.97 0 0 0 10.08 9.6H8.25a.75.75 0 0 0 0 1.5h1.828a5.969 5.969 0 0 0 .676 1.432l-1.12 1.122a.75.75 0 1 0 1.06 1.06l1.122-1.12c.443.28.927.49 1.432.676v1.98a.75.75 0 0 0 1.5 0v-1.98a5.97 5.97 0 0 0 1.432-.676l1.122 1.12a.75.75 0 1 0 1.06-1.06l-1.12-1.122c.28-.443.49-.927.676-1.432H15.75a.75.75 0 0 0 0-1.5h-1.828a5.97 5.97 0 0 0-.676-1.432L14.364 7.05z" fill="black" fillOpacity="0.5"/>
    </NotifIconBg>
  )
}

function IconNewUser() {
  return (
    <NotifIconBg>
      <path d="M18.4325 17.25C17.4807 15.6044 16.0138 14.4244 14.3019 13.865C15.1487 13.3609 15.8066 12.5928 16.1746 11.6786C16.5425 10.7644 16.6002 9.75475 16.3388 8.8046C16.0774 7.85444 15.5113 7.01637 14.7275 6.41908C13.9437 5.82178 12.9855 5.4983 12 5.4983C11.0146 5.4983 10.0564 5.82178 9.27256 6.41908C8.48875 7.01637 7.92267 7.85444 7.66126 8.8046C7.39985 9.75475 7.45756 10.7644 7.82554 11.6786C8.19351 12.5928 8.8514 13.3609 9.69817 13.865C7.9863 14.4237 6.51942 15.6037 5.56755 17.25C5.53264 17.3069 5.50949 17.3702 5.49945 17.4363C5.48942 17.5023 5.49271 17.5696 5.50912 17.6343C5.52554 17.6991 5.55476 17.7598 5.59504 17.8131C5.63533 17.8663 5.68587 17.911 5.74369 17.9444C5.8015 17.9778 5.86542 17.9992 5.93168 18.0075C5.99793 18.0158 6.06517 18.0108 6.12944 17.9926C6.1937 17.9745 6.25369 17.9437 6.30585 17.9021C6.35802 17.8604 6.40131 17.8087 6.43317 17.75C7.61067 15.715 9.69192 14.5 12 14.5C14.3082 14.5 16.3894 15.715 17.5669 17.75C17.5988 17.8087 17.6421 17.8604 17.6942 17.9021C17.7464 17.9437 17.8064 17.9745 17.8707 17.9926C17.9349 18.0108 18.0022 18.0158 18.0684 18.0075C18.1347 17.9992 18.1986 17.9778 18.2564 17.9444C18.3142 17.911 18.3648 17.8663 18.4051 17.8131C18.4453 17.7598 18.4746 17.6991 18.491 17.6343C18.5074 17.5696 18.5107 17.5023 18.5006 17.4363C18.4906 17.3702 18.4675 17.3069 18.4325 17.25ZM8.50005 10C8.50005 9.30776 8.70532 8.63108 9.0899 8.0555C9.47449 7.47993 10.0211 7.03133 10.6607 6.76642C11.3002 6.50151 12.0039 6.4322 12.6829 6.56725C13.3618 6.7023 13.9854 7.03564 14.4749 7.52513C14.9644 8.01461 15.2977 8.63825 15.4328 9.31718C15.5678 9.99612 15.4985 10.6999 15.2336 11.3394C14.9687 11.9789 14.5201 12.5256 13.9445 12.9101C13.369 13.2947 12.6923 13.5 12 13.5C11.0721 13.499 10.1824 13.1299 9.52627 12.4738C8.87011 11.8176 8.50104 10.928 8.50005 10Z" fill="black"/>
    </NotifIconBg>
  )
}

function IconSubscribe() {
  return (
    <NotifIconBg>
      <path d="M12 5.25a5.25 5.25 0 0 0-5.25 5.25c0 2.887-.638 4.638-1.2 5.625a.75.75 0 0 0 .65 1.125h11.6a.75.75 0 0 0 .65-1.125c-.562-.987-1.2-2.738-1.2-5.625A5.25 5.25 0 0 0 12 5.25z" fill="black" fillOpacity="0.15"/>
      <path d="M12 4.5a5.998 5.998 0 0 0-6 6c0 2.625-.6 4.313-1.125 5.25H18.75C18.075 14.813 17.25 13.125 17.25 10.5A5.998 5.998 0 0 0 12 4.5zM10.5 18a1.5 1.5 0 0 0 3 0" stroke="black" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
      <circle cx="17" cy="7" r="2.5" fill="#95A4FC"/>
      <path d="M16 7h2M17 6v2" stroke="white" strokeWidth="1" strokeLinecap="round"/>
    </NotifIconBg>
  )
}

const activities = [
  { title: 'You fixed a bug.', when: 'Just now', icon: <IconBugFix /> },
  { title: 'New user registered.', when: '59 minutes ago', icon: <IconNewUser /> },
  { title: 'You fixed a bug.', when: '12 hours ago', icon: <IconBugFix /> },
  { title: 'Andi Lane subscribed to you.', when: 'Today, 11:59 AM', icon: <IconSubscribe /> },
]

const contacts = [
  { name: 'Admin', avatar: 'https://i.pravatar.cc/32?img=47' },
  { name: 'Kelvin Chukumaeze', avatar: 'https://i.pravatar.cc/32?img=12' },
  { name: 'Chinaza Ukaegbu', avatar: 'https://i.pravatar.cc/32?img=23' },
]

export default function RightBar() {
  return (
    <aside className="rightbar">
      <section className="rb-section">
        <div className="rb-section-header">
          <span className="rb-section-title">Notifications</span>
          <button className="rb-see-all">See all</button>
        </div>
        <ul className="notifications">
          {activities.map((a, i) => (
            <li key={i} className="notification">
              {a.icon}
              <div className="notif-body">
                <div className="notif-title">{a.title}</div>
                <div className="notif-when">{a.when}</div>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="rb-section">
        <div className="rb-section-header">
          <span className="rb-section-title">Contacts</span>
          <button className="rb-see-all">Add new</button>
        </div>
        <ul className="contacts">
          {contacts.map((c, i) => (
            <li key={i} className="contact-item">
              <div className="contact-avatar-wrap">
                <img src={c.avatar} alt={c.name} className="contact-avatar" />
                <span className="contact-dot" />
              </div>
              <span className="contact-name">{c.name}</span>
            </li>
          ))}
        </ul>
      </section>
    </aside>
  )
}
