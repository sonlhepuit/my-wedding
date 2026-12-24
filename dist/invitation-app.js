// Draws the invitation (cover, sections, album, gift and confirmation dialogs) from invitation-data.js.
(function (React, ReactDOMClient, ReactDOM, JSX) {
  'use strict';

  const jsx = JSX.jsx;

  let a$1 = { vi: { name: 'Vietnamese', nativeName: 'Tiếng Việt' } },
    r$7 = 'vi';
  function H(e) {
    return false;
  }
  function _$2(e) {
    return e?.length ? e : [r$7];
  }
  function T$1(e, n) {
    if (null != e) {
      if ('object' != typeof e) return e;
      if (null != e[n]) return e[n];
      for (let t of D[n] ?? []) if (null != e[t]) return e[t];
      return e.en ?? e.vi ?? Object.values(e)[0];
    }
  }
  let D = {};
  function Z$2(e) {
    return null != e && 'object' == typeof e && !Object.values(e).some((e) => 'string' == typeof e && e.trim().length > 0);
  }
  function A$3(e, n) {
    if (null == e) return !1;
    let t = n[0] ?? 'vi';
    return (T$1(e, t) ?? '').trim().length > 0 || n.slice(1).some((n) => O(e, t, n).trim().length > 0);
  }
  function S$3(e, n) {
    return null == e ? n : Z$2(e) ? '' : e;
  }
  function W(e) {
    if (!e || 'object' != typeof e || Array.isArray(e)) return !1;
    let n = Object.keys(e);
    return n.length > 0 && n.every((e) => e in a$1);
  }
  function O(e, n, t) {
    if (null == e) return '';
    if ('string' == typeof e) return t === n ? e : '';
    if (t in e) return e[t] ?? '';
    for (let n of D[t] ?? []) if (n in e) return e[n] ?? '';
    return '';
  }
  function R(e) {
    return [...new Set(e)];
  }
  function F(e, n) {
    let t = arguments.length > 2 && void 0 !== arguments[2] ? arguments[2] : ' / ';
    return R(n.map((n) => T$1(e, n) ?? '').filter(Boolean)).join(t);
  }

  let s$a = { MINIMALISM_DARKRED: 'minimalism_darkred' };

  let s$9 = { vi: ['Họ t\xean cha đỡ đầu', 'Họ t\xean mẹ đỡ đầu'] };
  function m$2() {
    let a = new Date();
    a.setMonth(a.getMonth() + 1);
    let e = a.getDay();
    return a.setDate(a.getDate() + ((6 - e + 7) % 7 || 7)), a.toISOString().slice(0, 10);
  }
  let l$9 = [
    'groomShortName',
    'brideShortName',
    'groomFullName',
    'brideFullName',
    'groomFather',
    'groomMother',
    'brideFather',
    'brideMother',
    'groomAccountName',
    'brideAccountName',
  ];
  function h$1(a) {
    let e = { ...a };
    for (let a of l$9) {
      var i;
      a in e &&
        'string' == typeof e[a] &&
        (e[a] = (i = e[a])
          ? i
              .normalize('NFC')
              .split(' ')
              .map((a) =>
                a !== a.toLowerCase() && a !== a.toUpperCase()
                  ? a
                  : a.toLowerCase().replace(/(^|[-'’])(\p{L})/gu, (a, e, i) => e + i.toUpperCase())
              )
              .join(' ')
          : i);
    }
    return e;
  }
  let d$6 = {
      groomShortName: '',
      brideShortName: '',
      groomFullName: 'Họ t\xean ch\xfa rể',
      brideFullName: 'Họ t\xean c\xf4 d\xe2u',
      groomBirthOrder: { vi: 'Trưởng Nam' },
      brideBirthOrder: { vi: '\xdat Nữ' },
      groomParentTitle: { vi: '\xd4ng B\xe0' },
      brideParentTitle: { vi: '\xd4ng B\xe0' },
      groomFather: 'Họ t\xean cha ch\xfa rể',
      groomMother: 'Họ t\xean mẹ ch\xfa rể',
      groomAddress: void 0,
      brideFather: 'Họ t\xean cha c\xf4 d\xe2u',
      brideMother: 'Họ t\xean mẹ c\xf4 d\xe2u',
      brideAddress: void 0,
      sponsorNames: s$9.vi,
      date: m$2(),
      time: '18:00',
      guestReceptionTime: '17:00',
      banquetTime: '18:00',
      showReceptionTimes: !0,
      timeFormat: '24h',
      timezone: 'Asia/Ho_Chi_Minh',
      address: void 0,
      customAnnouncementText: { vi: 'TR\xc2N TRỌNG B\xc1O TIN\nLỄ TH\xc0NH H\xd4N CỦA CON CH\xdaNG T\xd4I' },
      showFamilyInfo: !0,
      thankYouNote: { vi: 'Sự hiện diện của qu\xfd kh\xe1ch l\xe0 niềm vinh hạnh của gia đ\xecnh ch\xfang t\xf4i!' },
      countdown: { vi: 'C\xf9ng đếm ngược' },
      weddingAlbum: { vi: 'Album Ảnh' },
      addToCalendar: { vi: 'Th\xeam v\xe0o lịch' },
      giftBox: { vi: 'Hộp Mừng Cưới' },
      guestReception: { vi: 'Đ\xf3n kh\xe1ch' },
      partyStart: { vi: 'Khai tiệc' },
      receptionAt: { vi: 'Tiệc cưới sẽ diễn ra v\xe0o l\xfac:' },
      atTime: { vi: 'V\xc0O L\xdaC' },
      partyVenueTitle: { vi: 'Tiệc cưới sẽ tổ chức tại' },
      ceremonyInfoTitle: { vi: 'TH\xd4NG TIN LỄ CƯỚI' },
      receptionInfoTitle: { vi: 'TH\xd4NG TIN TIỆC CƯỚI' },
      timelineTitle: { vi: 'LỊCH TR\xccNH NG\xc0Y CƯỚI' },
      rsvpButton: { vi: 'X\xc1C NHẬN' },
      rsvpTitle: { vi: 'X\xe1c nhận tham dự' },
      rsvpSubtitle: {
        vi: 'Sự hiện diện của {{salutation}} l\xe0 niềm vinh hạnh cho gia đ\xecnh ch\xfang t\xf4i. Xin x\xe1c nhận để ch\xfang t\xf4i chuẩn bị chu đ\xe1o nhất.',
      },
      rsvpNameLabel: { vi: 'T\xean của {{salutation}}' },
      rsvpNamePlaceholder: { vi: 'Nhập t\xean của {{salutation}}' },
      rsvpAttendQuestion: { vi: '{{Salutation}} sẽ đến chứ?' },
      rsvpAttendYes: { vi: 'T\xf4i sẽ đến' },
      rsvpAttendNo: { vi: 'Rất tiếc, t\xf4i kh\xf4ng thể đến' },
      rsvpGuestCountLabel: { vi: 'Số lượng kh\xe1ch (bao gồm {{salutation}})' },
      rsvpMessageLabel: { vi: 'Lời nhắn cho c\xf4 d\xe2u ch\xfa rể' },
      rsvpMessagePlaceholder: { vi: 'Để lại lời nhắn (kh\xf4ng bắt buộc)' },
      rsvpSubmitText: { vi: 'Gửi x\xe1c nhận' },
      rsvpCloseText: { vi: 'Đ\xf3ng' },
      rsvpErrorText: { vi: 'C\xf3 lỗi xảy ra. Vui l\xf2ng thử lại.' },
      guestSalutation: { vi: 'bạn' },
      groomLabel: { vi: 'Ch\xfa Rể' },
      brideLabel: { vi: 'C\xf4 D\xe2u' },
      tapToOpen: { vi: 'Nhấn để mở' },
      saveQR: { vi: 'Lưu QR' },
      saveQRFallback: { vi: 'Nhấn giữ v\xe0o m\xe3 QR để lưu ảnh nh\xe9' },
      giftBoxLegacyLabel: { vi: 'Mừng Cưới' },
      envelopeGreeting: { vi: 'Th\xe2n Mời' },
      envelopeInviteMessage: { vi: 'Đến dự buổi tiệc chung vui c\xf9ng gia đ\xecnh' },
      envelopeOpenButton: { vi: 'Mở thiệp' },
      qrScanText: { vi: 'Qu\xe9t m\xe3 để gửi mừng cưới' },
      groomAccountName: '',
      brideAccountName: '',
      giftMethods: [],
      galleryImages: [],
      comments: [],
      showRsvp: !0,
      rsvpQuestions: [],
      ceremonies: [],
      timelineEvents: [],
      showTimeline: !1,
      showMap: !0,
      showThankYou: !0,
      showParty: !0,
      partyType: 'wedding',
      showBank: !0,
      brideFirst: !1,
      activeLocales: ['vi'],
    },
    u$7 = {
      wedding: {},
      celebration: {
        receptionInfoTitle: { vi: 'TH\xd4NG TIN TIỆC B\xc1O HỶ' },
        receptionAt: { vi: 'Tiệc b\xe1o hỷ sẽ diễn ra v\xe0o l\xfac:' },
        partyVenueTitle: { vi: 'Tiệc b\xe1o hỷ sẽ tổ chức tại' },
        timelineTitle: { vi: 'LỊCH TR\xccNH TIỆC B\xc1O HỶ' },
        ceremonyInfoTitle: { vi: 'TH\xd4NG TIN BUỔI LỄ' },
      },
      engagement: {
        receptionInfoTitle: { vi: 'TH\xd4NG TIN LỄ Đ\xcdNH H\xd4N' },
        receptionAt: { vi: 'Lễ đ\xednh h\xf4n sẽ diễn ra v\xe0o l\xfac:' },
        partyVenueTitle: { vi: 'Lễ đ\xednh h\xf4n sẽ tổ chức tại' },
        timelineTitle: { vi: 'LỊCH TR\xccNH LỄ Đ\xcdNH H\xd4N' },
        ceremonyInfoTitle: { vi: 'TH\xd4NG TIN LỄ Đ\xcdNH H\xd4N' },
        customAnnouncementText: { vi: 'TR\xc2N TRỌNG B\xc1O TIN\nLỄ Đ\xcdNH H\xd4N CỦA CON CH\xdaNG T\xd4I' },
        giftBox: { vi: 'Hộp Qu\xe0 Mừng' },
        giftBoxLegacyLabel: { vi: 'Qu\xe0 Mừng' },
        qrScanText: { vi: 'Qu\xe9t m\xe3 để gửi qu\xe0 mừng' },
      },
    };
  function N$3(a) {
    return 'string' == typeof a && Object.prototype.hasOwnProperty.call(u$7, a) ? a : 'wedding';
  }
  function A$2(a, e) {
    let i = u$7[N$3(e)],
      n = Object.keys(i);
    if (0 === n.length) return a;
    let t = { ...a };
    for (let e of n) {
      let n = a[e],
        o = i[e];
      t[e] = W(n) && W(o) ? { ...n, ...o } : o;
    }
    return t;
  }
  let p$2 = { [s$a.ROYAL_V2_GREEN]: { giftDisplayMode: 'gift_box' }, [s$a.MINIMALISM_BROWN]: { giftDisplayMode: 'gift_box' } };
  function z$2(a) {
    let e;
    e = d$6;
    let n = p$2[a];
    return n ? { ...e, ...n } : e;
  }
  let k$2 = ['groomFather', 'groomMother', 'brideFather', 'brideMother'],
    I$2 = ['groomAddress', 'brideAddress', 'time', 'guestReceptionTime', 'banquetTime'],
    c$3 = new Set([...I$2, 'address']);
  function T(a) {
    return 'string' == typeof a
      ? a.trim().length > 0
      : !!a && 'object' == typeof a && Object.values(a).some((a) => 'string' == typeof a && a.trim().length > 0);
  }
  function E$1(a, e) {
    let i = A$2(a, e?.partyType),
      n = { ...i, ...(e ?? {}) },
      t = (a) => {
        let i = e?.[a];
        return 'string' == typeof i || (i && 'object' == typeof i) ? T(i) : null != i;
      };
    for (let a of I$2) t(a) || (n[a] = void 0);
    let o = (a) => T(e?.[a]),
      s = k$2.some(o);
    for (let a of k$2) o(a) || (n[a] = s ? '' : i[a]);
    for (let a of Object.keys(i)) {
      if (c$3.has(a)) continue;
      let t = i[a],
        o = e?.[a];
      W(t) && W(o) && (n[a] = { ...t, ...o });
    }
    return n;
  }
  let M$1 = { vi: 'X\xc1C NHẬN THAM DỰ' };
  function f$5(a, e) {
    if (a === e) return !0;
    if (null == a || typeof a != typeof e) return !1;
    if ('string' == typeof a || 'string' == typeof e) return a === e;
    let i = Object.keys(a).sort(),
      n = Object.keys(e).sort();
    return i.length === n.length && i.every((i, r) => i === n[r] && a[i] === e[i]);
  }
  function v$3(a, e) {
    return !a.rsvpButton || f$5(a.rsvpButton, d$6.rsvpButton) || f$5(a.rsvpButton, M$1)
      ? e.length > 1
        ? d$6.rsvpButton
        : M$1
      : a.rsvpButton;
  }

  const Z$1 = () => null;

  var TEXT = {
    envelope: { openButton: 'Mở thiệp' },
    googleMap: { directions: 'Chỉ đường', fallbackText: 'Nhập link Google Maps ở trên để hiển thị bản đồ' },
    giftMethods: { forGroom: 'Chú Rể', forBride: 'Cô Dâu', forFamily: 'Gia Đình', forJoint: 'Chung', forCustom: 'Tùy chọn' },
    wishModal: { openGiftBox: 'Mở hộp mừng cưới', tapToOpen: 'Nhấn để mở' },
    calendarError: 'Vui lòng nhập đầy đủ ngày, giờ, tên chú rể và tên cô dâu để thêm vào Calendar.',
  };

  const lookup = (ns, key) => (ns ? ns + '.' + key : key).split('.').reduce((o, k) => o?.[k], TEXT);
  // Texts of the few labels the page draws itself.
  function c$2(ns) {
    return (key, values) => String(lookup(ns, key) ?? '').replace(/\{(\w+)\}/g, (m, k) => values?.[k] ?? m);
  }
  const Ym = () => 'vi';

  function r$6(e) {
    let t = /(\S+)[ \t]+(\S+)(\s*)$/.exec(e);
    if (!t) return e;
    let [, a, r, n] = t;
    if ([...a].length + 1 + [...r].length > 14) return e;
    let s = e.slice(0, t.index);
    return /\S\s+$/.test(s) ? s + a + '\xa0' + r + n : e;
  }

  let l$8 = { start: 'items-start', center: 'items-center', end: 'items-end' },
    i$a = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/,
    o$4 = (e) => (e && i$a.test(e) ? { letterSpacing: 0 } : void 0);
  function d$5(e) {
    let {
        field: t,
        getText: a,
        locales: i,
        className: d,
        secondaryClassName: c,
        fallback: m,
        display: p,
        stackAlign: u = 'center',
        noOrphan: f = !1,
      } = e,
      h = (e) => (f && e ? r$6(e) : e),
      g = i[0] || 'vi',
      b = (e) => void 0,
      y = (e, r) => (a ? a(e) : r ? T$1(t, e) : O(t, g, e) || void 0);
    if (i.length <= 1) {
      let e = h(y(i[0] || 'vi', !0)) || m;
      return JSX.jsx('span', { dir: 'auto', lang: b(), className: d, style: o$4(e), children: e });
    }
    let _ = i.map((e, t) => y(e, 0 === t));
    if ('inline' === p || ('flex' === p && R(_.filter(Boolean)).length <= 2)) {
      let e = _.filter(Boolean),
        t = h(R(e).join(' / ')) || m;
      return JSX.jsx('span', { dir: 'auto', className: d, style: o$4(t), children: t });
    }
    return JSX.jsx('span', {
      className: `flex flex-col ${l$8[u]}`,
      children: i.map((e, t) => {
        let a = _[t];
        return (!a && t > 0) || (a && t > 0 && _.slice(0, t).includes(a))
          ? null
          : JSX.jsx(
              'span',
              {
                dir: 'auto',
                lang: b(),
                className: 0 === t ? d : c || `${d || ''} text-[0.85em] opacity-70`,
                style: o$4(a),
                children: h(a) || m,
              },
              e
            );
      }),
    });
  }

  function r$5(e) {
    let t = 'string' == typeof e ? Number(e) : e;
    return 'number' != typeof t || !Number.isInteger(t) || t < 1 ? null : t;
  }
  function s$8(e) {
    return null === e || e > 1;
  }

  function x$3(e) {
    let {
        layout: t = 'modal',
        invitationId: a,
        mode: o,
        guestName: x,
        guestCode: f,
        rsvpQuestions: y = [],
        buttonBg: u = '#1f2937',
        buttonText: g = '#ffffff',
        isPreview: h = !1,
        maxGuestCount: w,
        onSuccess: b,
        onCloseAfterSuccess: N,
        locales: v = ['vi'],
        data: C = {},
      } = e,
      j = v.length > 0 ? v : ['vi'],
      S = [j[0] ?? 'vi'],
      F$1 = (e) => !F(e.label, j).trim();
    h ? y : y.filter((e) => !F$1(e));
    let [I, B] = React.useState(x || ''),
      [P, R] = React.useState(x || '');
    (x || '') !== P && (R(x || ''), B(x || ''));
    let [D, $] = React.useState(''),
      [A, L] = React.useState(1);
    React.useState({});
    let [G, M] = React.useState(''),
      [E, O] = React.useState(!1);
    React.useState('');
    React.useState(!1);
    let q = r$5(w),
      X = s$8(q),
      J = null === q ? A : Math.min(A, q),
      K = (e) =>
        (function (e, t) {
          let a = (e) => {
              if ('string' == typeof t) return t.trim() || 'bạn';
              let a = t?.[e] ?? t?.vi;
              return 'string' == typeof a && a.trim() ? a : 'bạn';
            },
            l = (e, t) => {
              let a = t.charAt(0).toUpperCase() + t.slice(1);
              return e.replace(/\{\{Salutation\}\}/g, a).replace(/\{\{salutation\}\}/g, t);
            };
          return 'string' == typeof e
            ? l(e, a('vi'))
            : e && 'object' == typeof e
            ? Object.fromEntries(
                Object.entries(e).map((e) => {
                  let [t, r] = e;
                  return [t, 'string' == typeof r ? l(r, a(t)) : r];
                })
              )
            : e;
        })(C[e] ?? d$6[e], C.guestSalutation);
    F(K('rsvpErrorText'), j);
    let Z = (e) => e.preventDefault(),
      ee = '';
    return JSX.jsxs('div', {
      'data-part': 'inline' === t ? 'rsvp' : void 0,
      'data-keep-width': '',
      className: ee,
      children: [
        JSX.jsx('h2', {
          className: 'text-xl font-semibold text-gray-900 mb-1',
          children: JSX.jsx(d$5, { field: K('rsvpTitle'), locales: j, display: 'stack' }),
        }),
        JSX.jsx('div', {
          className: 'text-sm text-gray-500 mb-6',
          children: JSX.jsx(d$5, { field: K('rsvpSubtitle'), locales: j, display: 'stack' }),
        }),
        JSX.jsxs('form', {
          onSubmit: Z,
          className: 'space-y-4',
          children: [
            JSX.jsxs('div', {
              children: [
                JSX.jsx('label', {
                  className: 'block text-sm font-medium text-gray-700 mb-1.5',
                  children: JSX.jsx(d$5, { field: K('rsvpNameLabel'), locales: j, display: 'flex' }),
                }),
                JSX.jsx('input', {
                  type: 'text',
                  value: I,
                  onChange: (e) => B(e.target.value),
                  disabled: 'personalized' === o,
                  required: 'anonymous' === o,
                  placeholder: F(K('rsvpNamePlaceholder'), S),
                  className: `w-full px-4 py-3 border border-gray-200 rounded-xl text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent transition-shadow placeholder:text-gray-400 ${
                    'personalized' === o ? 'bg-gray-50 text-gray-800' : 'bg-white text-gray-900'
                  }`,
                }),
              ],
            }),
            JSX.jsxs('div', {
              children: [
                JSX.jsx('label', {
                  className: 'block text-sm font-medium text-gray-700 mb-2',
                  children: JSX.jsx(d$5, { field: K('rsvpAttendQuestion'), locales: j, display: 'flex' }),
                }),
                JSX.jsxs('div', {
                  className: 'space-y-2',
                  children: [
                    JSX.jsxs('label', {
                      className: `flex items-center gap-3 py-2.5 px-3 rounded-xl border-2 cursor-pointer transition-all duration-200 ${
                        'yes' === D
                          ? 'border-emerald-500 bg-emerald-50/50'
                          : 'border-gray-100 bg-gray-50/50 hover:border-gray-200 hover:bg-gray-50'
                      }`,
                      children: [
                        JSX.jsx('input', {
                          type: 'radio',
                          name: 'attending',
                          value: 'yes',
                          checked: 'yes' === D,
                          onChange: (e) => $(e.target.value),
                          className: 'sr-only',
                        }),
                        JSX.jsx('div', {
                          className: `w-8 h-8 rounded-full flex items-center justify-center transition-colors ${
                            'yes' === D ? 'bg-emerald-500' : 'bg-gray-200'
                          }`,
                          children: JSX.jsx('svg', {
                            className: `w-4 h-4 ${'yes' === D ? 'text-white' : 'text-gray-500'}`,
                            fill: 'none',
                            stroke: 'currentColor',
                            viewBox: '0 0 24 24',
                            children: JSX.jsx('path', {
                              strokeLinecap: 'round',
                              strokeLinejoin: 'round',
                              strokeWidth: 2,
                              d: 'M5 13l4 4L19 7',
                            }),
                          }),
                        }),
                        JSX.jsx('span', {
                          className: `text-sm font-medium ${'yes' === D ? 'text-emerald-700' : 'text-gray-700'}`,
                          children: JSX.jsx(d$5, { field: K('rsvpAttendYes'), locales: j, display: 'flex' }),
                        }),
                      ],
                    }),
                    JSX.jsxs('label', {
                      className: `flex items-center gap-3 py-2.5 px-3 rounded-xl border-2 cursor-pointer transition-all duration-200 ${
                        'no' === D ? 'border-red-400 bg-red-50/50' : 'border-gray-100 bg-gray-50/50 hover:border-gray-200 hover:bg-gray-50'
                      }`,
                      children: [
                        JSX.jsx('input', {
                          type: 'radio',
                          name: 'attending',
                          value: 'no',
                          checked: 'no' === D,
                          onChange: (e) => $(e.target.value),
                          className: 'sr-only',
                        }),
                        JSX.jsx('div', {
                          className: `w-8 h-8 rounded-full flex items-center justify-center transition-colors ${
                            'no' === D ? 'bg-red-400' : 'bg-gray-200'
                          }`,
                          children: JSX.jsx('svg', {
                            className: `w-4 h-4 ${'no' === D ? 'text-white' : 'text-gray-500'}`,
                            fill: 'none',
                            stroke: 'currentColor',
                            viewBox: '0 0 24 24',
                            children: JSX.jsx('path', {
                              strokeLinecap: 'round',
                              strokeLinejoin: 'round',
                              strokeWidth: 2,
                              d: 'M6 18L18 6M6 6l12 12',
                            }),
                          }),
                        }),
                        JSX.jsx('span', {
                          className: `text-sm font-medium ${'no' === D ? 'text-red-600' : 'text-gray-700'}`,
                          children: JSX.jsx(d$5, { field: K('rsvpAttendNo'), locales: j, display: 'flex' }),
                        }),
                      ],
                    }),
                  ],
                }),
              ],
            }),
            'yes' === D &&
              JSX.jsxs('div', {
                className: 'animate-in fade-in slide-in-from-top-2 duration-200 space-y-3',
                children: [
                  X &&
                    JSX.jsxs('div', {
                      className: 'flex flex-wrap items-center justify-between gap-x-3 gap-y-2',
                      children: [
                        JSX.jsxs('label', {
                          className: 'min-w-0 flex-1 basis-28 text-sm font-medium text-gray-700',
                          children: [
                            JSX.jsx(d$5, { field: K('rsvpGuestCountLabel'), locales: j, display: 'stack', stackAlign: 'start' }),
                            !1,
                          ],
                        }),
                        JSX.jsxs('div', {
                          className: 'ms-auto flex shrink-0 items-center gap-2.5',
                          children: [
                            JSX.jsx('button', {
                              type: 'button',
                              onClick: () => L(Math.max(1, J - 1)),
                              className:
                                'w-8 h-8 rounded-full border border-gray-200 flex items-center justify-center text-gray-600 hover:bg-gray-50 transition-colors',
                              children: JSX.jsx('svg', {
                                className: 'w-3.5 h-3.5',
                                fill: 'none',
                                stroke: 'currentColor',
                                viewBox: '0 0 24 24',
                                children: JSX.jsx('path', {
                                  strokeLinecap: 'round',
                                  strokeLinejoin: 'round',
                                  strokeWidth: 2,
                                  d: 'M20 12H4',
                                }),
                              }),
                            }),
                            JSX.jsx('span', { className: 'w-8 text-center text-lg font-semibold text-gray-900', children: J }),
                            JSX.jsx('button', {
                              type: 'button',
                              disabled: null !== q && J >= q,
                              onClick: () => L(null === q ? J + 1 : Math.min(J + 1, q)),
                              className:
                                'w-8 h-8 rounded-full border border-gray-200 flex items-center justify-center text-gray-600 hover:bg-gray-50 transition-colors disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:bg-transparent',
                              children: JSX.jsx('svg', {
                                className: 'w-3.5 h-3.5',
                                fill: 'none',
                                stroke: 'currentColor',
                                viewBox: '0 0 24 24',
                                children: JSX.jsx('path', {
                                  strokeLinecap: 'round',
                                  strokeLinejoin: 'round',
                                  strokeWidth: 2,
                                  d: 'M12 4v16m8-8H4',
                                }),
                              }),
                            }),
                          ],
                        }),
                      ],
                    }),
                  !1,
                ],
              }),
            ('yes' === D || 'no' === D) &&
              JSX.jsxs('div', {
                className: 'animate-in fade-in slide-in-from-top-2 duration-200 space-y-1.5',
                children: [
                  JSX.jsx('label', {
                    className: 'block text-sm font-medium text-gray-700',
                    children: JSX.jsx(d$5, { field: K('rsvpMessageLabel'), locales: j, display: 'flex' }),
                  }),
                  JSX.jsx('textarea', {
                    rows: 3,
                    value: G,
                    onChange: (e) => M(e.target.value),
                    maxLength: 1e3,
                    placeholder: F(K('rsvpMessagePlaceholder'), j),
                    className:
                      'w-full px-3 py-2 border border-gray-200 rounded-lg text-base sm:text-sm bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent transition-shadow placeholder:text-gray-400 resize-none',
                  }),
                ],
              }),
            !1,
            JSX.jsx('button', {
              type: 'submit',
              disabled: E || !D,
              className:
                'w-full py-3.5 text-sm font-semibold rounded-xl transition-all duration-200 hover:scale-[1.02] hover:shadow-lg active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:scale-100 disabled:hover:shadow-none',
              style: { backgroundColor: u, color: g, boxShadow: '0 4px 12px -2px rgba(0,0,0,0.2)' },
              children: JSX.jsx(d$5, { field: K('rsvpSubmitText'), locales: j, display: 'flex' }),
            }),
          ],
        }),
      ],
    });
  }
  function f$4(e) {
    let {
        isOpen: t,
        onClose: a,
        invitationId: n,
        mode: m,
        guestName: c,
        guestCode: d,
        rsvpQuestions: p = [],
        buttonBg: f = '#1f2937',
        buttonText: y = '#ffffff',
        isPreview: u = !1,
        maxGuestCount: g,
        locales: h = ['vi'],
        data: w = {},
      } = e,
      b = h.length > 0 ? h : ['vi'],
      [N, v] = React.useState(!1),
      [C, j] = React.useState(!1);
    if (
      (React.useEffect(() => {
        j(!0);
      }, []),
      React.useEffect(() => {
        t && v(!0);
      }, [t]),
      (!t && !N) || !C)
    )
      return null;
    let S = () => {
        v(!1),
          setTimeout(() => {
            a();
          }, 200);
      },
      k = F(w.rsvpCloseText ?? d$6.rsvpCloseText, b);
    return ReactDOM.createPortal(
      JSX.jsx('div', {
        className: `fixed inset-0 z-[9999] flex items-center justify-center p-4 transition-all duration-300 ${
          t ? 'bg-black/60 backdrop-blur-sm' : 'bg-transparent pointer-events-none'
        }`,
        onClick: S,
        children: JSX.jsxs('div', {
          className: `bg-white rounded-2xl shadow-2xl max-w-md w-full max-h-[85vh] relative overflow-hidden transition-all duration-300 ${
            t ? 'scale-100 opacity-100' : 'scale-95 opacity-0'
          }`,
          onClick: (e) => e.stopPropagation(),
          children: [
            JSX.jsx('div', {
              className: 'relative px-6 pt-6 pb-4',
              children: JSX.jsx('button', {
                onClick: S,
                className:
                  'absolute top-4 right-4 w-8 h-8 flex items-center justify-center rounded-full bg-gray-100 text-gray-500 hover:bg-gray-200 hover:text-gray-700 transition-colors',
                'aria-label': k,
                children: JSX.jsx('svg', {
                  className: 'w-4 h-4',
                  fill: 'none',
                  stroke: 'currentColor',
                  viewBox: '0 0 24 24',
                  children: JSX.jsx('path', {
                    strokeLinecap: 'round',
                    strokeLinejoin: 'round',
                    strokeWidth: 2,
                    d: 'M6 18L18 6M6 6l12 12',
                  }),
                }),
              }),
            }),
            JSX.jsx('div', {
              className: 'px-6 pb-6 overflow-y-auto max-h-[calc(85vh-72px)]',
              children: JSX.jsx(x$3, {
                layout: 'modal',
                invitationId: n,
                mode: m,
                guestName: c,
                guestCode: d,
                rsvpQuestions: p,
                buttonBg: f,
                buttonText: y,
                isPreview: u,
                maxGuestCount: g,
                onCloseAfterSuccess: S,
                locales: b,
                data: w,
              }),
            }),
          ],
        }),
      }),
      document.body
    );
  }
  let y$3 = { buttonBg: '#2E5C8A', buttonText: 'white' };
  function u$6(e) {
    let {
        invitationId: t,
        guestCode: a,
        guestName: o,
        customTheme: n,
        isPreview: m = !1,
        data: c,
        buttonClassName: p,
        buttonStyle: u,
        showArrow: g = !0,
        containerClassName: h,
        inlineContainerClassName: w,
        inlineContainerStyle: b,
      } = e,
      N = React.useMemo(() => _$2(c?.activeLocales), [c?.activeLocales]),
      [v, C] = React.useState(!1),
      j = { ...y$3, ...n },
      k = u?.backgroundColor ?? j.buttonBg,
      F = u?.color ?? j.buttonText;
    return JSX.jsxs(JSX.Fragment, {
      children: [
        JSX.jsx('div', {
          className: h,
          'data-part': 'rsvp',
          children: JSX.jsx('button', {
            type: 'button',
            onClick: () => C(!0),
            className:
              p ||
              'group relative px-10 py-4 rounded-full font-semibold tracking-wide transition-all duration-300 ease-out hover:scale-[1.02] hover:shadow-lg active:scale-[0.98]',
            style: u,
            children: JSX.jsxs('span', {
              className: 'relative z-10 flex min-h-0 items-center justify-center gap-2',
              children: [JSX.jsx(d$5, { field: c?.rsvpButton ?? d$6.rsvpButton, locales: N, display: 'inline' }), !1],
            }),
          }),
        }),
        JSX.jsx(f$4, {
          isOpen: v,
          onClose: () => C(!1),
          invitationId: t,
          mode: a ? 'personalized' : 'anonymous',
          guestName: o,
          guestCode: a,
          rsvpQuestions: c?.rsvpQuestions,
          buttonBg: k,
          buttonText: F,
          isPreview: m,
          maxGuestCount: c?.rsvpMaxGuestCount,
          locales: N,
          data: c,
        }),
      ],
    });
  }

  function n$a(e) {
    return 'string' == typeof e ? e : e.url;
  }
  function s$7(e) {
    let t = 'string' == typeof e ? { x: 0.5, y: 0.5 } : e.position || { x: 0.5, y: 0.5 };
    return { objectPosition: `${100 * t.x}% ${100 * t.y}%` };
  }

  function r$4(e) {
    try {
      'function' == typeof e.showModal ? e.showModal() : e.setAttribute('open', '');
    } catch (e) {
      if (e instanceof DOMException && 'InvalidStateError' === e.name) return;
      throw e;
    }
  }

  function i$9(e) {
    let { images: t, initialIndex: a = 0, isOpen: i, onClose: n, activeRingColor: m = '#e9ce9e' } = e,
      [c, d] = React.useState(a),
      p = React.useRef(null),
      x = React.useRef(null),
      f = React.useRef(null),
      y = React.useRef(null),
      u = React.useRef(null),
      [g, h] = React.useState({ scale: 1, tx: 0, ty: 0 }),
      w = React.useRef({ mode: 'none', startDist: 0, startScale: 1, startTx: 0, startTy: 0, startX: 0, startY: 0, lastTapTime: 0 }),
      b = React.useCallback(() => h({ scale: 1, tx: 0, ty: 0 }), []),
      N = React.useCallback((e, t, a) => {
        let l = u.current;
        if (!l) return { tx: t, ty: a };
        let r = (l.clientWidth * (e - 1)) / 2,
          o = (l.clientHeight * (e - 1)) / 2;
        return { tx: Math.max(-r, Math.min(r, t)), ty: Math.max(-o, Math.min(o, a)) };
      }, []);
    React.useEffect(() => {
      let e = p.current;
      e && (i && !e.open ? (r$4(e), d(a)) : !i && e.open && ('function' == typeof e.close ? e.close() : e.removeAttribute('open')));
    }, [i, a]),
      React.useEffect(() => {
        let e = p.current;
        if (!e) return;
        let t = () => {
          n();
        };
        return e.addEventListener('close', t), () => e.removeEventListener('close', t);
      }, [n]),
      React.useEffect(() => {
        let e = y.current;
        if (!e) return;
        let t = e.children[c];
        if (!t) return;
        let a = e.offsetWidth,
          l = t.offsetLeft,
          r = t.offsetWidth;
        e.scrollTo({ left: l - a / 2 + r / 2, behavior: 'smooth' });
      }, [c]),
      React.useEffect(() => {
        if (!i) return;
        let e = (e) => {
          'ArrowLeft' === e.key
            ? (e.preventDefault(), d((e) => (e - 1 + t.length) % t.length))
            : 'ArrowRight' === e.key && (e.preventDefault(), d((e) => (e + 1) % t.length));
        };
        return document.addEventListener('keydown', e), () => document.removeEventListener('keydown', e);
      }, [i, t.length]);
    let v = React.useCallback(() => {
        b(), d((e) => (e - 1 + t.length) % t.length);
      }, [t.length, b]),
      C = React.useCallback(() => {
        b(), d((e) => (e + 1) % t.length);
      }, [t.length, b]);
    React.useEffect(() => {
      b();
    }, [c, i, b]);
    let j = (e) => Math.hypot(e[0].clientX - e[1].clientX, e[0].clientY - e[1].clientY),
      S = React.useCallback(
        (e) => {
          let t = w.current;
          2 === e.touches.length
            ? ((t.mode = 'pinch'), (t.startDist = j(e.touches)), (t.startScale = g.scale), (t.startTx = g.tx), (t.startTy = g.ty))
            : 1 === e.touches.length &&
              ((t.startX = e.touches[0].clientX),
              (t.startY = e.touches[0].clientY),
              (t.startTx = g.tx),
              (t.startTy = g.ty),
              (t.mode = g.scale > 1 ? 'pan' : 'swipe'),
              (f.current = null),
              (x.current = e.touches[0].clientX));
        },
        [g]
      ),
      k = React.useCallback(
        (e) => {
          let t = w.current;
          if ('pinch' === t.mode && 2 === e.touches.length) {
            let a = Math.max(1, Math.min(4, (t.startScale * j(e.touches)) / (t.startDist || 1)));
            h({ scale: a, ...N(a, t.startTx, t.startTy) });
          } else if ('pan' === t.mode && 1 === e.touches.length) {
            let a = t.startTx + (e.touches[0].clientX - t.startX),
              l = t.startTy + (e.touches[0].clientY - t.startY);
            h((e) => ({ scale: e.scale, ...N(e.scale, a, l) }));
          } else 'swipe' === t.mode && (f.current = e.touches[0].clientX);
        },
        [N]
      ),
      F = React.useCallback(
        (e) => {
          let t = w.current;
          if ('swipe' === t.mode && null != x.current && null != f.current) {
            let e = x.current - f.current;
            e > 50 ? C() : e < -50 && v();
          }
          'pinch' === t.mode && g.scale <= 1.02 && b(), (x.current = null), (f.current = null), 0 === e.touches.length && (t.mode = 'none');
        },
        [C, v, b, g.scale]
      ),
      T = React.useCallback((e) => {
        e.stopPropagation();
        let t = e.timeStamp,
          a = w.current;
        t - a.lastTapTime < 300 && h((e) => (e.scale > 1 ? { scale: 1, tx: 0, ty: 0 } : { scale: 2.5, tx: 0, ty: 0 })), (a.lastTapTime = t);
      }, []),
      z = React.useCallback(() => {
        let e = p.current;
        e && ('function' == typeof e.close ? e.close() : (e.removeAttribute('open'), n()));
      }, [n]),
      I = React.useCallback(
        (e) => {
          e !== c && d(e);
        },
        [c]
      );
    return t.length
      ? JSX.jsxs('dialog', {
          ref: p,
          className: 'modal',
          children: [
            JSX.jsx('div', {
              className: 'modal-box max-w-none w-auto h-auto bg-transparent shadow-none p-0 m-0 cursor-pointer',
              onClick: z,
              children: JSX.jsxs('div', {
                className: 'flex flex-col items-center h-[100dvh] w-screen px-2 sm:px-4 pt-10 sm:pt-12 pb-4 sm:pb-6',
                children: [
                  JSX.jsx('form', {
                    method: 'dialog',
                    className: 'absolute right-2 sm:right-4 top-2 sm:top-4 z-10',
                    children: JSX.jsx('button', {
                      className: 'btn btn-sm btn-circle btn-ghost text-white text-xl sm:text-2xl hover:bg-white/20',
                      'aria-label': 'Close lightbox',
                      children: '✕',
                    }),
                  }),
                  JSX.jsxs('div', {
                    className:
                      'absolute top-2 sm:top-4 left-2 sm:left-4 text-white text-sm sm:text-lg bg-black/40 px-2 sm:px-3 py-1 rounded-full shadow-md z-10',
                    onClick: (e) => e.stopPropagation(),
                    children: [c + 1, ' / ', t.length],
                  }),
                  JSX.jsxs('div', {
                    ref: u,
                    className:
                      'relative flex flex-1 w-full max-w-5xl items-center justify-center cursor-pointer px-8 sm:px-12 min-h-0 overscroll-none',
                    style: { touchAction: 'none' },
                    onTouchStart: S,
                    onTouchMove: k,
                    onTouchEnd: F,
                    children: [
                      JSX.jsx('button', {
                        type: 'button',
                        className:
                          'btn btn-circle btn-ghost text-white text-2xl sm:text-4xl absolute left-0 sm:left-2 z-10 hover:bg-white/20 btn-sm sm:btn-md',
                        onClick: (e) => {
                          e.stopPropagation(), v();
                        },
                        'aria-label': 'Previous image',
                        children: '‹',
                      }),
                      JSX.jsx('img', {
                        src: n$a(t[c]),
                        alt: `Ảnh cưới ${c + 1}`,
                        className: 'max-h-full max-w-full rounded-xl sm:rounded-2xl object-contain shadow-2xl select-none cursor-default',
                        style: {
                          transform: `translate(${g.tx}px, ${g.ty}px) scale(${g.scale})`,
                          transition: 'none' === w.current.mode ? 'transform 0.2s ease-out' : 'none',
                          willChange: 'transform',
                          touchAction: 'none',
                        },
                        draggable: !1,
                        onClick: T,
                      }),
                      JSX.jsx('button', {
                        type: 'button',
                        className:
                          'btn btn-circle btn-ghost text-white text-2xl sm:text-4xl absolute right-0 sm:right-2 z-10 hover:bg-white/20 btn-sm sm:btn-md',
                        onClick: (e) => {
                          e.stopPropagation(), C();
                        },
                        'aria-label': 'Next image',
                        children: '›',
                      }),
                    ],
                  }),
                  JSX.jsx('div', {
                    ref: y,
                    className:
                      'flex-shrink-0 flex gap-2 sm:gap-3 overflow-x-auto px-2 sm:px-4 py-2 sm:py-3 mt-3 sm:mt-4 bg-black/30 rounded-lg backdrop-blur-sm max-w-[90vw] sm:max-w-[80vw] cursor-default [&::-webkit-scrollbar]:hidden',
                    style: { scrollbarWidth: 'none', msOverflowStyle: 'none' },
                    onClick: (e) => e.stopPropagation(),
                    children: t.map((e, t) =>
                      JSX.jsx(
                        'button',
                        {
                          type: 'button',
                          onClick: () => I(t),
                          className: `flex-shrink-0 h-12 w-12 sm:h-16 sm:w-16 rounded-md sm:rounded-lg overflow-hidden transition-all duration-200 ${
                            t === c ? 'scale-105 shadow-lg' : 'opacity-60 hover:opacity-100'
                          }`,
                          style: t === c ? { outline: `2px solid ${m}`, outlineOffset: '2px' } : void 0,
                          'aria-label': `View image ${t + 1}`,
                          'aria-current': t === c ? 'true' : void 0,
                          children: JSX.jsx('img', {
                            src: n$a(e),
                            className: 'h-full w-full object-cover',
                            alt: `Thumbnail ${t + 1}`,
                            draggable: !1,
                          }),
                        },
                        `${n$a(e)}-${t}`
                      )
                    ),
                  }),
                ],
              }),
            }),
            JSX.jsx('form', {
              method: 'dialog',
              className: 'modal-backdrop bg-black/85',
              children: JSX.jsx('button', { children: 'close' }),
            }),
          ],
        })
      : null;
  }

  // "2027-01-23 10:30" in Vietnam, which keeps UTC+7 all year round.
  const u$5 = (text) => new Date(text.replace(' ', 'T') + '+07:00');

  var $e0$1 = u$5;

  // The lunar dates of the two wedding days.
  const LUNAR = { '2027-01-22': 'Tức ngày 15 tháng 12 năm Bính Ngọ', '2027-01-23': 'Tức ngày 16 tháng 12 năm Bính Ngọ' };
  const iso = (d) =>
    typeof d === 'string'
      ? d
      : [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');
  const Yk = (d) => LUNAR[iso(d)] ?? null;

  const j3 = (locale, options) => new Intl.DateTimeFormat('vi-VN', options);

  function d$4(e, t) {
    if (!e) return '';
    if ('12h' !== t) return e;
    let n = /^(\d{1,2}):(\d{2})/.exec(e.trim());
    if (!n) return e;
    let i = parseInt(n[1], 10),
      a = n[2];
    return Number.isNaN(i) || i > 23 ? e : `${i % 12 == 0 ? 12 : i % 12}:${a} ${i < 12 ? 'AM' : 'PM'}`;
  }
  function m$1(e, t) {
    return j3(t, { weekday: 'long' }).format(e);
  }
  function u$4(e) {
    return `TH\xc1NG ${e}`;
  }
  function $$4(e) {
    return !!e && !isNaN(new Date(`${e}T12:00:00`).getTime());
  }
  function c$1(e) {
    let t = arguments.length > 1 && void 0 !== arguments[1] ? arguments[1] : r$7;
    let [n, i, a] = e.split('-'),
      r = new Date(`${e}T12:00:00`);
    isNaN(r.getTime());
    return { day: a.padStart(2, '0'), month: i.padStart(2, '0'), year: n, dayName: m$1(r, t), monthDisplay: u$4(i.padStart(2, '0')) };
  }
  let N$2 = {
    wedding: { vi: (e, t, n) => ({ title: `Đ\xe1m cưới ${e} & ${t}`, details: `Tiệc cưới của ${e} & ${t} tại ${n}` }) },
    celebration: { vi: (e, t, n) => ({ title: `Tiệc b\xe1o hỷ ${e} & ${t}`, details: `Tiệc b\xe1o hỷ của ${e} & ${t} tại ${n}` }) },
    engagement: { vi: (e, t, n) => ({ title: `Lễ đ\xednh h\xf4n ${e} & ${t}`, details: `Lễ đ\xednh h\xf4n của ${e} & ${t} tại ${n}` }) },
  };
  function f$3(e, t) {
    return (function (e) {
      let {
        date: t,
        time: n,
        timezone: a = 'Asia/Ho_Chi_Minh',
        groomFullName: r,
        brideFullName: p,
        address: d,
        locale: h = r$7,
        partyType: l,
      } = e;
      if (!t || !n || !r || !p) return '#';
      let [g] = t.split('-').map(Number);
      if (isNaN(g) || g < 1900 || g > 2100) return '#';
      let m = T$1(d, h) ?? '',
        u = $e0$1(`${t} ${n}`),
        $ = new Date(u.getTime() + 72e5),
        c = (e) => e.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z',
        f = N$2[N$3(l)],
        { title: B, details: S } = (f[h] ?? f.vi)(r, p, m);
      return `https://www.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(B)}&dates=${c(u)}/${c(
        $
      )}&ctz=${a}&details=${encodeURIComponent(S)}&location=${encodeURIComponent(m)}`;
    })({
      date: e.date || '',
      time: e.banquetTime || e.time || '',
      timezone: e.timezone,
      groomFullName: T$1(e.groomFullName, t) || '',
      brideFullName: T$1(e.brideFullName, t) || '',
      address: e.address,
      locale: t,
      partyType: e.partyType,
    });
  }
  function S$2(e) {
    return Array.isArray(e.giftMethods) && e.giftMethods.length > 0;
  }
  function k$1(e) {
    return !1 !== e.showTimeline && (e.timelineEvents?.length ?? 0) > 0;
  }
  function V(e, t) {
    var n;
    return (n = t?.showGallery), (e ?? n) !== !1;
  }
  function b$3(e, t) {
    var n;
    return (n = t?.showThankYou), (e ?? n) !== !1;
  }
  function C$2(e, t) {
    var n;
    return (n = t?.showFamilyInfo), (e ?? n) !== !1;
  }
  function y$2(e, t) {
    var n;
    return (n = t?.showBank), (e ?? n) !== !1;
  }
  function w$2(e, t) {
    return !!(Array.isArray(t) ? t : [t]).some((t) => T$1(e.address, t));
  }
  function _$1(e) {
    return e ? e.trim().split(/\s+/).slice(-2).join(' ') : '';
  }
  function P(e) {
    return !!e && e.trim().length > 0;
  }
  function A$1(e, t, n) {
    let i = T$1(e, n)?.trim();
    return i || _$1(T$1(t, n) || '');
  }
  function z$1(e) {
    let t = e.activeLocales?.[0] ?? r$7,
      n = (e) => T$1(e, t) ?? '',
      i = {
        name: A$1(e.groomShortName, e.groomFullName, t),
        fullName: n(e.groomFullName),
        shortNameField: e.groomShortName,
        fullNameField: e.groomFullName,
        birthOrder: e.groomBirthOrder,
        label: e.groomLabel,
        parentTitle: e.groomParentTitle,
        father: n(e.groomFather),
        mother: n(e.groomMother),
        fatherField: e.groomFather,
        motherField: e.groomMother,
        address: e.groomAddress,
        photo: e.groomPhoto,
        photoCrop: e.groomPhotoCrop,
      },
      a = {
        name: A$1(e.brideShortName, e.brideFullName, t),
        fullName: n(e.brideFullName),
        shortNameField: e.brideShortName,
        fullNameField: e.brideFullName,
        birthOrder: e.brideBirthOrder,
        label: e.brideLabel,
        parentTitle: e.brideParentTitle,
        father: n(e.brideFather),
        mother: n(e.brideMother),
        fatherField: e.brideFather,
        motherField: e.brideMother,
        address: e.brideAddress,
        photo: e.bridePhoto,
        photoCrop: e.bridePhotoCrop,
      };
    return e.brideFirst ? [a, i] : [i, a];
  }
  function K(e) {
    let t = e.envelopeDateType || 'party';
    switch (t) {
      case 'engagement':

      default:
        return { date: e.date || '', time: e.time || '' };
    }
  }
  function I$1(e, t) {
    if (!e) return null;
    let n = t.map((t) => Yk(e)).filter((e) => null != e && '' !== e),
      i = R(n);
    return i.length > 0 ? i.join(' / ') : null;
  }
  let q = /(?:^|\s)(?:[a-z]+:)?gap(?:-x)?-/;
  function x$2(e) {
    let t = e ?? '',
      n = q.test(t) ? '' : ' gap-x-3';
    return `${t} whitespace-nowrap min-w-max${n}`;
  }

  function n$9(e, t, a) {
    let r = document.createElement('span');
    (r.style.visibility = 'hidden'),
      (r.style.position = 'absolute'),
      (r.style.whiteSpace = 'nowrap'),
      (r.style.fontSize = `${t}px`),
      (r.style.fontFamily = a?.fontFamily ?? 'ui-serif, Georgia, Cambria, "Times New Roman", Times, serif'),
      a?.fontWeight !== void 0 && (r.style.fontWeight = String(a.fontWeight)),
      a?.letterSpacing !== void 0 && (r.style.letterSpacing = a.letterSpacing),
      (r.textContent = e),
      document.body.appendChild(r);
    let n = r.offsetWidth;
    return document.body.removeChild(r), n;
  }
  function s$6(e, t, a, s, l, i) {
    let [o, d] = React.useState(t);
    return (
      React.useLayoutEffect(() => {
        if (!e) return void d(window.innerWidth >= 768 ? a : t);
        let r = !1,
          o = () => {
            if (r) return;
            let o = s.current;
            if (!o) return;
            let c = o.offsetWidth;
            if (0 === c) return;
            let m = window.innerWidth >= 768 ? a : t,
              p = i?.minSize ?? Math.max(12, 0.5 * m),
              u = i?.widthScale ?? 1,
              f = i?.fitPadding ?? 0.95,
              h = c * u,
              g = n$9(e, m, l),
              x = m;
            g > h && ((x = (h / g) * m * f), (x = Math.max(p, Math.min(m, x))));
            let b = Math.round(x),
              y = n$9(e, b, l);
            for (
              y > h &&
              b > p &&
              (y = n$9(e, (b = Math.max(p, Math.round((x = (h / y) * b * f)))), l)) > h &&
              b > p &&
              (b = Math.max(p, Math.floor((h / y) * b * f)));
              b > p && n$9(e, b, l) > h;

            )
              b -= 1;
            d(b);
          };
        (async () => {
          try {
            if ((await document.fonts?.ready, l?.fontFamily && document.fonts?.load)) {
              var n;
              let r = ((n = l.fontFamily), (n.split(',')[0]?.trim() ?? '').replace(/^["']|["']$/g, '').trim());
              if (r) {
                let n = window.innerWidth >= 768 ? a : t,
                  s = r.includes(' ') ? `${n}px "${r}"` : `${n}px ${r}`;
                try {
                  await document.fonts.load(s, e);
                } catch {}
              }
            }
          } finally {
            if (r) return;
            requestAnimationFrame(() => {
              requestAnimationFrame(() => {
                r || o();
              });
            });
          }
        })();
        let c = s.current,
          m =
            'undefined' != typeof ResizeObserver && c
              ? new ResizeObserver(() => {
                  r || o();
                })
              : null;
        c && m && m.observe(c);
        let p = () => o();
        return (
          window.addEventListener('resize', p),
          () => {
            (r = !0), m?.disconnect(), window.removeEventListener('resize', p);
          }
        );
      }, [e, t, a, s, l?.fontFamily, l?.fontWeight, l?.letterSpacing, i?.minSize, i?.widthScale, i?.fitPadding]),
      o
    );
  }
  function c(e) {
    let t = (e) => `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(e)}`,
      c = e.address?.trim() ?? '';
    return c ? t(c) : null;
  }

  function n$8(e) {
    let [t, a] = React.useState(!1);
    if (
      (React.useEffect(() => {
        if (!window.matchMedia) return;
        let e = window.matchMedia('(min-width: 768px)'),
          t = () => a(e.matches);
        return t(), e.addEventListener('change', t), () => e.removeEventListener('change', t);
      }, []),
      e)
    )
      return t
        ? e.md
          ? e.md
          : { width: Math.round(1.35 * e.width), height: Math.round(1.35 * e.height) }
        : { width: e.width, height: e.height };
  }

  function s$5(e) {
    return [e.fatherField, e.motherField, e.father, e.mother]
      .flatMap((e) => ('object' == typeof e && null !== e ? Object.values(e) : [e]))
      .filter((e) => 'string' == typeof e && e.length > 0)
      .reduce((e, t) => (e.length >= t.length ? e : t), '');
  }
  function l$6(e, t) {
    let a = arguments.length > 2 && void 0 !== arguments[2] ? arguments[2] : {},
      { fontFamily: l, fontWeight: i = 600, baseSizeMobile: o = 14, baseSizeTablet: d = 15, minSize: c = 10 } = a,
      m = React.useRef(null),
      p = React.useRef(null),
      u = React.useMemo(() => ({ fontFamily: l, fontWeight: i }), [l, i]),
      f = React.useMemo(() => ({ minSize: c, widthScale: 1, fitPadding: 0.95 }), [c]),
      h = Math.min(s$6(s$5(e), o, d, m, u, f), s$6(s$5(t), o, d, p, u, f));
    return { firstSideRef: m, secondSideRef: p, nameStyleForSide: () => ({ fontSize: `${h}px` }) };
  }
  function d$2(e) {
    return React.useMemo(
      () => (e.ceremonies ?? []).map((t) => (t.time ? { ...t, time: d$4(t.time, e.timeFormat) } : t)),
      [e.ceremonies, e.timeFormat]
    );
  }
  function u$3(e) {
    let t = React.useMemo(() => _$2(e.activeLocales), [e.activeLocales]),
      a = t[0],
      r = React.useCallback((e, a) => JSX.jsx(d$5, { field: e, locales: t, display: a }), [t]),
      s = React.useMemo(() => t.map((t) => ({ locale: t, parts: c$1(e.date, t) })), [e.date, t]),
      l = s[0].parts,
      i = React.useMemo(() => I$1(e.date, t), [e.date, t]),
      d = f$3(e, a),
      [u, f] = React.useMemo(() => z$1(e), [e]);
    return {
      activeLocales: t,
      locale: a,
      dt: r,
      allPartyDates: s,
      partyDate: l,
      lunarDate: i,
      calendarUrl: d,
      firstPerson: u,
      secondPerson: f,
    };
  }
  function f$2() {
    let e = React.useRef(new Map());
    return (
      React.useEffect(() => {
        let t = () => {
          let t = window.scrollY,
            n = [];
          e.current.forEach((e) => {
            let s;
            (s = t * e.speed), void 0 !== e.maxPx && (s = Math.min(s, e.maxPx));
            n.push({ item: e, offset: s });
          }),
            n.forEach((e) => {
              let { item: t, offset: a } = e;
              t.el.style.transform = t.template.replace('{y}', `${a}px`);
            });
        };
        t(),
          window.addEventListener('scroll', t, { passive: !0 }),
          window.addEventListener('resize', t, { passive: !0 }),
          window.addEventListener('load', t);
        let a = 'undefined' == typeof ResizeObserver ? null : new ResizeObserver(() => t());
        return (
          a?.observe(document.documentElement),
          () => {
            window.removeEventListener('scroll', t),
              window.removeEventListener('resize', t),
              window.removeEventListener('load', t),
              a?.disconnect(),
              e.current.clear();
          }
        );
      }, []),
      React.useCallback(function (t) {
        let a = arguments.length > 1 && void 0 !== arguments[1] ? arguments[1] : 'translateY({y})',
          r = arguments.length > 2 ? arguments[2] : void 0,
          n = arguments.length > 3 && void 0 !== arguments[3] ? arguments[3] : 'page';
        return (s) => {
          if (s) {
            let l = e.current.has(s);
            if ((e.current.set(s, { el: s, speed: t, template: a, maxPx: r, origin: n }), l)) return;
            let i = 'viewport' === n ? 0 : window.scrollY * t;
            void 0 !== r && 'viewport' !== n && (i = Math.min(i, r)), (s.style.transform = a.replace('{y}', `${i}px`));
          }
        };
      }, [])
    );
  }

  // wedding-map.js puts the route map and the 3D film here.
  const $$3 = () => jsx('div', { 'data-wedding-map-slot': '' });

  new URLSearchParams();

  function n$7(e, t) {
    return t.map((t) => T$1(e, t) ?? '').find((e) => e.trim().length > 0) ?? '';
  }

  let n$6 = /*#__PURE__*/ React.createContext(null);
  function l$5() {
    return React.useContext(n$6);
  }
  let i$8 = /*#__PURE__*/ React.createContext(null);
  function d$1() {
    return React.useContext(i$8);
  }

  function i$7(e) {
    let { color: t, className: a = 'block mt-4' } = e;
    l$5();
    d$1();
    let d = `text-xs opacity-50 hover:opacity-70 transition-opacity ${a}`;
    return JSX.jsx('span', { className: d, style: { color: t }, children: 'Hồng Sơn ♡ Lan Anh' });
  }

  // The components' animations live in invitation.css.
  function Style() {
    return null;
  }

  let a = /iPhone|iPad|iPod|Android/i;
  function i$6() {
    return 'undefined' != typeof navigator && a.test(navigator.userAgent);
  }
  function n$5() {
    let e = arguments.length > 0 && void 0 !== arguments[0] ? arguments[0] : 'undefined' == typeof navigator ? void 0 : navigator;
    if (!e || !a.test(e.userAgent)) return !1;
    if ('function' != typeof e.share || 'function' != typeof e.canShare) return !0;
    try {
      return !e.canShare({ files: [new File([''], 'qr.png', { type: 'image/png' })] });
    } catch {
      return !0;
    }
  }
  function u$2(e) {
    try {
      return Promise.resolve(navigator.share(e));
    } catch (e) {
      return Promise.reject(e);
    }
  }

  let n$4 = class n extends Error {
    constructor(e, t) {
      super(`Media fetch failed (${e})`), (this.status = e), (this.url = t), (this.name = 'MediaFetchError');
    }
    get isMissing() {
      return 404 === this.status || 403 === this.status || 410 === this.status;
    }
  };
  async function l$4(e, t, a) {
    let r = arguments.length > 3 && void 0 !== arguments[3] ? arguments[3] : 'image/png';
    e.startsWith('data:image/svg+xml');
    let i = async () => {
        for (let t = 0; ; t++) {
          if (a?.aborted) throw new DOMException('Download cancelled', 'AbortError');
          try {
            let t = await fetch(e, { signal: a });
            if (!t.ok) throw new n$4(t.status, e);
            return await t.blob();
          } catch (e) {
            if (!(e instanceof TypeError) || t >= 1 || a?.aborted) throw e;
            await new Promise((e) => setTimeout(e, 300));
          }
        }
      },
      o = await i();
    return new File([o], t, { type: o.type || r });
  }
  async function i$5(e, t) {
    let a = t || e.name;
    if (i$6() && 'share' in navigator && navigator.canShare?.({ files: [e] })) {
      let t = a === e.name ? e : new File([e], a, { type: e.type });
      try {
        await u$2({ files: [t] });
        return;
      } catch (e) {
        if (e instanceof Error && 'AbortError' === e.name) return;
      }
    }
    let n = URL.createObjectURL(e),
      s = document.createElement('a');
    (s.href = n),
      (s.download = a),
      (s.style.display = 'none'),
      document.body.appendChild(s),
      s.click(),
      setTimeout(() => {
        URL.revokeObjectURL(n), s.remove();
      }, 1e3);
  }

  function i$4(e) {
    let { qrUrl: t, downloadUrl: a, fileName: i, label: o, fallbackLabel: d, colors: c, compact: m = !1, className: p = '' } = e,
      u = React.useRef(null),
      [f, h] = React.useState(!1),
      [g, x] = React.useState(!1);
    React.useEffect(() => {
      try {
        x(n$5());
      } catch {}
    }, []),
      React.useEffect(() => {
        let e = !1;
        return (
          (u.current = null),
          h(!1),
          l$4(t, i)
            .then((t) => {
              e || (u.current = t);
            })
            .catch(() => void 0),
          () => {
            e = !0;
          }
        );
      }, [t, i]);
    let b = `${p} inline-flex items-center gap-1 font-medium rounded-full transition-colors`,
      y = { color: c.primary, backgroundColor: `${c.primary}15` },
      _ = JSX.jsx('svg', {
        className: m ? 'w-3 h-3' : 'w-3.5 h-3.5',
        fill: 'none',
        stroke: 'currentColor',
        viewBox: '0 0 24 24',
        strokeWidth: 2,
        children: JSX.jsx('path', {
          strokeLinecap: 'round',
          strokeLinejoin: 'round',
          d: 'M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4',
        }),
      });
    return JSX.jsxs(JSX.Fragment, {
      children: [
        g && a
          ? JSX.jsxs('a', { href: a, download: i, onClick: () => h(!0), className: b, style: y, children: [_, o] })
          : JSX.jsxs('button', {
              type: 'button',
              onClick: () => {
                let e = u.current;
                return n$5()
                  ? void h(!0)
                  : e
                  ? void i$5(e, i).catch(() => h(!0))
                  : void l$4(t, i)
                      .then((e) => i$5(e, i))
                      .catch(() => h(!0));
              },
              className: b,
              style: y,
              children: [_, o],
            }),
        f &&
          JSX.jsx('p', {
            className: `${m ? 'mt-1 text-[10px]' : 'mt-1.5 text-[11px]'} opacity-80`,
            style: { color: c.primary },
            children: d,
          }),
      ],
    });
  }

  // The QR pictures are the couple's own images, cut from their banking apps. Nothing here draws a QR code.
  function GiftCard({ data, forLabel, colors, saveQRText, fallbackText, compact }) {
    if (!data.qrImage || !data.accountNumber) return null;
    const owner = data.ownerName || data.accountName,
      label = forLabel ? forLabel + (owner ? ' - ' + owner : '') : data.accountName || data.bankName;
    const line = (text, extra = '') =>
      text && jsx('p', { className: (compact ? 'text-[10px]' : 'text-xs') + extra, style: { color: colors.text }, children: text }, text);
    return jsx('div', {
      className: 'flex flex-col items-center flex-1 max-w-[180px] sm:max-w-none',
      children: [
        jsx(
          'h3',
          {
            className:
              (compact ? 'mb-2 text-xs min-h-[2rem] flex items-start justify-center' : 'mb-3 text-sm') +
              ' font-medium text-center line-clamp-2',
            style: { color: colors.primary },
            children: label,
          },
          'label'
        ),
        jsx(
          'div',
          {
            className:
              (compact ? 'w-32 h-32 sm:w-40 sm:h-40' : 'w-44 h-44 sm:w-48 sm:h-48') +
              ' bg-white rounded-xl p-2 shadow-lg flex items-center justify-center',
            style: { border: `2px solid ${colors.primary}20` },
            children: jsx('img', { src: data.qrImage, alt: 'QR - ' + label, className: 'w-full h-full object-contain' }),
          },
          'qr'
        ),
        jsx(
          'div',
          {
            className: (compact ? 'mt-2' : 'mt-3') + ' text-center space-y-0.5',
            children: [line(data.bankName), line(data.accountNumber, ' font-mono'), line(data.accountName, ' font-semibold')],
          },
          'account'
        ),
        jsx(
          i$4,
          {
            qrUrl: data.qrImage,
            downloadUrl: data.qrImage,
            fileName: `qr-${data.accountName.replace(/\s+/g, '-').toLowerCase()}.png`,
            label: saveQRText,
            fallbackLabel: fallbackText,
            colors,
            compact,
            className: compact ? 'mt-1.5 text-[10px] px-2 py-1' : 'mt-2 text-xs px-3 py-1.5',
          },
          'save'
        ),
      ],
    });
  }
  const METHOD = {
    type: 'bank',
    brandName: (data) => data.bankName || '',
    iconSrc: () => '',
    supportsQR: true,
    fields: [],
    CustomCard: GiftCard,
    displayValue: (data) => data.accountNumber,
    displaySecondary: (data) => data.accountName,
  };
  const oJ = () => METHOD;
  let i$3 = { groom: d$6.groomLabel, bride: d$6.brideLabel };
  function o$2(e, t, a) {
    let l = [...t],
      o = e.customLabel ? F(e.customLabel, l) : '';
    if (o.trim()) return o;
    let d = i$3[e.for];
    return F(d, l);
  }

  function n$3(e) {
    const t = e && e.__esModule ? () => e.default : () => e;
    t.a = t;
    return t;
  }
  var $rt = { g: globalThis };

  var $m = { exports: {} };
  ((e) => {
    e.exports = [];
  }).call($m.exports, $m, $m.exports, $rt);
  var $i0 = $m.exports;
  new Set($i0.map((e) => e.code));
  function l$3(e) {
    return e?.giftMethods ?? [];
  }

  let s$1 = { vi: 'Hộp Qu\xe0 Mừng' };
  function l$1(e) {
    return e?.[0] ?? 'en';
  }
  function o$1(e, t) {
    if (!e) return s$1;
    let a = 'string' == typeof e ? { [l$1(t)]: e } : e,
      r = { ...s$1 },
      i = !1;
    for (let [e, t] of Object.entries(a)) t && t !== d$6.giftBox?.[e] && ((r[e] = t), (i = !0));
    return i ? r : s$1;
  }

  const $$2 = (...names) => names.flat().filter(Boolean).join(' ');
  const QP = (names) => names;

  let x$1 = { h1: 'h1', h2: 'h2', h3: 'h3', h4: 'h4', div: 'div', p: 'p' };
  function b$2(e) {
    let { field: t, locales: a, as: n = 'h2', className: s, style: l, display: i, textClassName: o, innerClassName: c } = e;
    if (!A$3(t, a)) return null;
    let m = x$1[n],
      p = JSX.jsx(d$5, { field: t, locales: a, display: i, className: o, noOrphan: !0 });
    return JSX.jsx(m, { className: s, style: l, children: c ? JSX.jsx('span', { className: c, children: p }) : p });
  }
  function _(e) {
    let {
        data: t,
        colors: a,
        fontFamily: s,
        sectionTitleStyle: i,
        mapClassName: o = 'h-[260px] md:h-[360px] w-full max-w-[340px] md:max-w-[600px] rounded-2xl border border-[#ffffff33]',
        mapBorderColor: c$1,
        className: x,
        containerStyle: _,
        addressClassName: v,
        titleBarBgColor: w,
        titleBarTextColor: j,
        titleBarOverlay: k,
        venueTitleClassName: N,
        venueTitleStyle: C,
        hideMapTitle: $,
        mapTitleClassName: z,
        mapTitleStyle: S,
      } = e,
      R = c$2('googleMap');
    let M = false,
      T = _$2(t.activeLocales),
      B = n$7(t.address, T),
      P = JSX.jsx(d$5, { field: t.address, locales: T }),
      D = `whitespace-pre-line ${v}`,
      O = c({ address: B });
    return B
      ? JSX.jsxs('section', {
          className: x,
          style: _,
          'data-part': 'map',
          children: [
            JSX.jsxs('div', {
              className: 'relative text-center',
              children: [
                JSX.jsx(b$2, {
                  as: 'h3',
                  field: t.partyVenueTitle,
                  locales: T,
                  className: N,
                  style: { ...i, fontSize: void 0, ...C },
                }),
                JSX.jsx('div', {
                  className: D,
                  style: { backgroundColor: a.addressBg, color: a.addressText, fontFamily: s },
                  children: P,
                }),
              ],
            }),
            !1 !== t.showMap &&
              B &&
              JSX.jsxs('div', {
                className: 'relative flex flex-col items-center gap-4 md:gap-5 w-full',
                'data-keep-width': '',
                children: [
                  !1,
                  JSX.jsx($$3, {
                    latitude: t.latitude,
                    longitude: t.longitude,
                    address: B,
                    mapAddress: t.mapAddress,
                    mapPlaceName: t.mapPlaceName,
                    placeId: t.placeId,
                    mapDisplayMode: t.mapDisplayMode,
                    className: o,
                    style: c$1 ? { borderColor: c$1 } : void 0,
                    fallbackClassName:
                      'flex h-[260px] w-full max-w-[340px] flex-col items-center justify-center gap-3 rounded-2xl border border-[#ffffff33] bg-black/20 text-center text-sm',
                    fallbackStyle: { color: a.mapFallbackText },
                    fallbackText: 'D\xe1n link Google Maps ở tr\xean để hiển thị bản đồ tại đ\xe2y',
                    showFallback: !1,
                  }),
                  O &&
                    !M &&
                    JSX.jsxs('a', {
                      href: O,
                      target: '_blank',
                      rel: 'noopener noreferrer',
                      className:
                        'inline-flex items-center gap-2 rounded-full px-5 py-2 text-sm md:text-base font-semibold transition-transform hover:scale-[1.03]',
                      style: { backgroundColor: a.addressBg, color: a.addressText, fontFamily: s },
                      children: [
                        JSX.jsx('svg', {
                          className: 'h-4 w-4 shrink-0',
                          viewBox: '0 0 24 24',
                          fill: 'none',
                          stroke: 'currentColor',
                          strokeWidth: '2',
                          strokeLinecap: 'round',
                          strokeLinejoin: 'round',
                          'aria-hidden': !0,
                          children: JSX.jsx('polygon', { points: '3 11 22 2 13 21 11 13 3 11' }),
                        }),
                        JSX.jsx('span', { children: R('directions') }),
                      ],
                    }),
                ],
              }),
          ],
        })
      : null;
  }
  n$3(Style);
  let Q = { minimalism_darkred: 'minimalism_darkred' };
  function J(e) {
    return `/images/envelope/${e}.webp`;
  }
  let Z = { sm: { width: 122, height: 167 }, md: { width: 154, height: 223 }, lg: { width: 186, height: 272 } },
    X = /*#__PURE__*/ React.memo(function (e) {
      let {
          assetKey: t,
          primaryColor: a = '#b91c1c',
          secondaryColor: n = '#fbbf24',
          hintColor: s,
          hintText: i,
          onClick: o,
          size: d = 'md',
          width: c,
          height: m,
          className: p = '',
        } = e,
        u = c$2('wishModal'),
        f = n$8(Z[d]),
        h = { width: c ?? f.width, height: m ?? f.height },
        g = i ?? u('tapToOpen');
      return JSX.jsxs('button', {
        type: 'button',
        onClick: o,
        style: { width: h.width + 60, height: h.height + 82 },
        'aria-label': u('openGiftBox'),
        className: `gift-envelope group relative cursor-pointer outline-none border-none bg-transparent ${p}`,
        children: [
          null,
          JSX.jsxs('div', {
            className: 'gift-envelope relative w-full h-full flex items-end justify-center pb-[48px]',
            children: [
              JSX.jsx('span', {
                style: { top: '6%', left: '12%', color: n, fontSize: 0.11 * h.width },
                className: 'gift-envelope ienv-sparkle absolute pointer-events-none z-20',
                children: '✦',
              }),
              JSX.jsx('span', {
                style: { top: '14%', right: '8%', color: n, fontSize: 0.08 * h.width },
                className: 'gift-envelope ienv-sparkle-2 absolute pointer-events-none z-20',
                children: '✦',
              }),
              JSX.jsx('span', {
                style: { top: '34%', left: '3%', color: n, fontSize: 0.07 * h.width },
                className: 'gift-envelope ienv-sparkle-3 absolute pointer-events-none z-20',
                children: '✦',
              }),
              JSX.jsx('span', {
                style: { top: '24%', right: '3%', color: n, fontSize: 0.07 * h.width },
                className: 'gift-envelope ienv-sparkle-4 absolute pointer-events-none z-20',
                children: '✦',
              }),
              JSX.jsxs('div', {
                style: { width: h.width, height: h.height },
                className: 'gift-envelope relative',
                children: [
                  JSX.jsx('div', {
                    style: {
                      left: '50%',
                      bottom: -6,
                      width: 0.66 * h.width,
                      height: 11,
                      marginLeft: -(0.66 * h.width) / 2,
                      borderRadius: '50%',
                      backgroundColor: 'rgba(0,0,0,0.45)',
                      filter: 'blur(4px)',
                      zIndex: 0,
                      willChange: 'transform, opacity',
                    },
                    className: 'gift-envelope ienv-shadow absolute pointer-events-none',
                  }),
                  JSX.jsx('img', {
                    src: J(t),
                    alt: '',
                    loading: 'lazy',
                    decoding: 'async',
                    style: {
                      width: '100%',
                      height: '100%',
                      objectFit: 'contain',
                      objectPosition: 'center bottom',
                      transformOrigin: '50% 100%',
                      transform: 'translateX(20%) translateY(-10%) scale(-0.8, 0.8) rotate(-15deg)',
                      zIndex: 1,
                      filter: 'drop-shadow(0 8px 14px rgba(0,0,0,0.18))',
                      willChange: 'transform',
                    },
                    className: 'gift-envelope ienv-back absolute inset-0 pointer-events-none',
                  }),
                  JSX.jsx('img', {
                    src: J(t),
                    alt: '',
                    loading: 'lazy',
                    decoding: 'async',
                    style: {
                      width: '100%',
                      height: '100%',
                      objectFit: 'contain',
                      objectPosition: 'center bottom',
                      rotate: '-10deg',
                      zIndex: 2,
                      filter: 'drop-shadow(0 10px 18px rgba(0,0,0,0.22))',
                      willChange: 'transform',
                    },
                    className: 'gift-envelope ienv-card absolute inset-0 pointer-events-none',
                  }),
                ],
              }),
            ],
          }),
          JSX.jsx('p', {
            style: { color: s || a },
            className: 'gift-envelope ienv-hint absolute bottom-0 left-1/2 -translate-x-1/2 text-xs whitespace-nowrap font-medium',
            children: g,
          }),
        ],
      });
    });
  function ed(e) {
    let { method: t, forLabel: a, locales: n, colors: s, saveQRText: i, fallbackText: o, compact: d = !1 } = e,
      c = Ym(),
      p = oJ(),
      u = a ?? o$2(t, [c]);
    {
      let e = p.CustomCard;
      return JSX.jsx(e, { data: t, forLabel: u, locale: c, locales: n ?? [c], colors: s, saveQRText: i, fallbackText: o, compact: d });
    }
  }
  let ef = /*#__PURE__*/ React.memo(function (e) {
    let {
        brideFirst: t = !1,
        colors: a,
        data: s,
        templateId: i,
        title: m,
        titleFont: p = 'font-pattaya',
        envelopeSize: f = 'md',
        giftBoxSize: h,
        envelopeImageSize: g,
        className: x = '',
        show: y,
        sectionTitleTextClassName: _,
        modalTitleClassName: v,
        sectionTitleStyle: w,
      } = e,
      N = _$2(s?.activeLocales);
    let z = o$1(s?.giftBox, N),
      S = m ?? F(z, N),
      [L, E] = React.useState(!1),
      F$1 = i ? Q[i] ?? null : null;
    n$8(h);
    let T = n$8(g),
      B = F(s?.saveQR ?? d$6.saveQR, N),
      P = F(s?.saveQRFallback ?? d$6.saveQRFallback, N),
      D = JSX.jsx(d$5, { field: s?.tapToOpen ?? d$6.tapToOpen, locales: N }),
      O = React.useMemo(() => {
        var e = l$3(s).filter((e) => !e.hidden);
        let a = (e) => {
          let a = 'bride' === e.for,
            r = 'groom' === e.for;
          if (t) {
            if (a) return 0;
            if (r) return 1;
          } else {
            if (r) return 0;
            if (a) return 1;
          }
          return 2;
        };
        return [...e].sort((e, t) => a(e) - a(t));
      }, [s, t]);
    if (!y$2(y, s) || 0 === O.length) return null;
    let U = { primary: a.primary, secondary: a.secondary, text: a.text },
      H = O.length >= 2,
      K = O.map((e) =>
        JSX.jsx(ed, { method: e, forLabel: o$2(e, N), locales: N, colors: U, saveQRText: B, fallbackText: P, compact: H }, e.id)
      );
    return JSX.jsxs('div', {
      className: `flex flex-col items-center justify-center py-8 ${x}`,
      style: { backgroundColor: a.background },
      children: [
        JSX.jsx(b$2, {
          field: z,
          locales: N,
          className: `mb-4 ${_ ?? 'text-2xl'} ${p} flex flex-col items-center`,
          style: { color: a.text, ...w },
        }),
        JSX.jsx(X, {
          assetKey: F$1,
          primaryColor: a.primary,
          secondaryColor: a.secondary,
          onClick: () => E(!0),
          size: f,
          width: T?.width,
          height: T?.height,
          hintColor: a.text,
          hintText: D,
        }),
        JSX.jsx(eh, {
          isOpen: L,
          onClose: () => E(!1),
          primary: a.primary,
          background: a.modalBackground || a.background,
          secondary: a.modalTextColor || a.text,
          titleColor: a.modalTitleColor,
          title: S,
          titleFont: p,
          sectionTitleTextClassName: v ?? _,
          sectionTitleStyle: w,
          children: K,
        }),
      ],
    });
  });
  function eh(e) {
    let {
        isOpen: t,
        onClose: a,
        primary: s,
        background: l,
        secondary: i,
        titleColor: o,
        title: d,
        titleFont: c,
        sectionTitleTextClassName: m,
        sectionTitleStyle: p,
        children: u,
      } = e,
      f = React.useRef(null);
    return (
      React.useEffect(() => {
        let e = f.current;
        e && (t ? r$4(e) : 'function' == typeof e.close ? e.close() : e.removeAttribute('open'));
      }, [t]),
      JSX.jsxs('dialog', {
        ref: f,
        className: 'modal modal-bottom sm:modal-middle',
        onClose: a,
        children: [
          JSX.jsxs('div', {
            className: 'modal-box max-w-lg sm:max-w-xl p-0 max-h-[90vh] overflow-y-auto',
            style: { backgroundColor: l },
            onClick: (e) => e.stopPropagation(),
            children: [
              JSX.jsxs('div', {
                className: 'relative px-6 pt-6 pb-4 text-center',
                style: { backgroundColor: s },
                children: [
                  JSX.jsx('button', {
                    type: 'button',
                    className: 'btn btn-sm btn-circle btn-ghost absolute right-3 top-3 text-white/80 hover:text-white hover:bg-white/20',
                    onClick: a,
                    children: JSX.jsx('svg', {
                      className: 'h-5 w-5',
                      fill: 'none',
                      viewBox: '0 0 24 24',
                      stroke: 'currentColor',
                      children: JSX.jsx('path', {
                        strokeLinecap: 'round',
                        strokeLinejoin: 'round',
                        strokeWidth: 2,
                        d: 'M6 18L18 6M6 6l12 12',
                      }),
                    }),
                  }),
                  d &&
                    JSX.jsx('h2', {
                      className: `${m ?? 'text-2xl'} ${c}`,
                      style: { textShadow: '1px 1px 2px rgba(0,0,0,0.2)', ...p, color: o ?? 'white' },
                      children: d,
                    }),
                ],
              }),
              JSX.jsx('div', {
                className: 'p-4 sm:p-6',
                children: JSX.jsx('div', {
                  className: 'flex flex-col items-center gap-4 sm:flex-row sm:flex-wrap sm:items-start sm:justify-center',
                  style: { color: i },
                  children: u,
                }),
              }),
            ],
          }),
          JSX.jsx('form', {
            method: 'dialog',
            className: 'modal-backdrop',
            children: JSX.jsx('button', { type: 'submit', onClick: a, children: 'close' }),
          }),
        ],
      })
    );
  }
  let eb = 'text-xs md:text-sm uppercase tracking-[0.25em]';
  function ey(e) {
    let {
        header: t,
        date: a,
        time: s,
        atTimeLabel: l,
        locales: i,
        primaryColor: c,
        secondaryColor: m,
        fontFamily: p,
        divider: f,
        className: h,
        style: g,
        headerClassName: x,
        headerStyle: y,
        timeInline: _,
        dateLayout: v,
        atTimeClassName: w,
        atTimeStyle: j,
        timeClassName: k,
        timeStyle: N,
        dateRowClassName: C,
        dateRowStyle: $,
        dateRowLeading: z,
        dateRowTrailing: S,
        datePartClassName: R$1,
        datePartStyle: L,
        dayClassName: A,
        dayStyle: E,
        yearClassName: I,
        yearStyle: F,
        lunarClassName: M,
        lunarStyle: T,
      } = e,
      B = `whitespace-pre-line ${x ?? 'font-normal text-[16px] md:text-[20px] text-center'}`,
      P = React.useMemo(() => i.map((e) => ({ locale: e, parts: c$1(a, e) })), [a, i])[0].parts,
      D = $$4(a),
      O = React.useMemo(() => {
        if (!a) return null;
        let e = i.map((e) => Yk(a)).filter((e) => null != e && '' !== e),
          t = R(e);
        return t.length > 0 ? t.join(' / ') : null;
      }, [a, i]),
      U = React.useMemo(() => {
        let e = i.map((e) => T$1(l, e)).filter(Boolean);
        return R(e).join(' / ');
      }, [l, i]);
    return 'stacked' === v
      ? JSX.jsxs('div', {
          className: h ?? 'relative flex flex-col items-center gap-4 md:gap-5 text-center',
          style: g ?? { fontFamily: p },
          children: [
            JSX.jsx(b$2, { as: 'div', field: t, locales: i, style: y ?? { color: m }, textClassName: B }),
            JSX.jsxs('div', {
              className: x$2(k),
              style: N ?? { color: m },
              children: [
                JSX.jsx('span', { children: [U, s].filter(Boolean).join(' ') }),
                JSX.jsx('span', {
                  children: D && JSX.jsx(d$5, { getText: (e) => c$1(a, e).dayName.toLocaleUpperCase(e), locales: i }),
                }),
              ],
            }),
            D &&
              JSX.jsxs('div', {
                className: C ?? 'flex items-center justify-center gap-4',
                style: $ ?? { color: c },
                children: [
                  z,
                  JSX.jsx('span', {
                    className: A ?? 'text-[40px] md:text-[46px] leading-none',
                    style: E ?? { fontFamily: p },
                    children: P.day,
                  }),
                  f,
                  JSX.jsxs('div', {
                    className: 'flex flex-col items-start justify-center gap-1 text-left',
                    children: [
                      JSX.jsx('span', {
                        className: R$1 ?? 'text-[14px] md:text-[18px] uppercase',
                        style: L ?? { fontFamily: p },
                        children: JSX.jsx(d$5, { getText: (e) => c$1(a, e).monthDisplay, locales: i }),
                      }),
                      JSX.jsx('span', {
                        className: I ?? 'text-[14px] md:text-[18px] uppercase',
                        style: F ?? { color: c, fontFamily: p },
                        children: P.year,
                      }),
                    ],
                  }),
                  S,
                ],
              }),
            O && JSX.jsxs('div', { className: M ?? eb, style: T ?? { color: m, fontFamily: p }, children: ['(', r$6(O), ')'] }),
          ],
        })
      : JSX.jsxs('div', {
          className: h ?? 'relative flex flex-col items-center gap-4 md:gap-5 text-center',
          style: g ?? { fontFamily: p },
          children: [
            _
              ? JSX.jsxs(JSX.Fragment, {
                  children: [
                    JSX.jsx(b$2, { as: 'div', field: t, locales: i, style: y ?? { color: m }, textClassName: B }),
                    (U || s) &&
                      JSX.jsxs('p', {
                        className: w ?? 'font-normal text-[14px] md:text-[15px] text-center uppercase',
                        style: j ?? { color: m },
                        children: [U, ' ', s],
                      }),
                  ],
                })
              : JSX.jsxs(JSX.Fragment, {
                  children: [
                    JSX.jsxs('div', {
                      className: 'flex flex-col items-center gap-2',
                      style: { color: m },
                      children: [
                        A$3(t, i) && JSX.jsx(d$5, { field: t, locales: i, className: B }),
                        U &&
                          JSX.jsx('p', {
                            className: w ?? 'font-normal text-[16px] md:text-[18px] mb-2 uppercase',
                            style: j ?? { color: m },
                            children: U,
                          }),
                      ],
                    }),
                    JSX.jsx('div', {
                      className: k ?? 'text-[20px] md:text-[30px]',
                      style: N ?? { color: c, fontFamily: p },
                      children: s,
                    }),
                  ],
                }),
            D &&
              JSX.jsxs(JSX.Fragment, {
                children: [
                  JSX.jsxs('div', {
                    className: C ?? 'flex items-center gap-6',
                    style: $ ?? { color: c },
                    children: [
                      JSX.jsx('span', {
                        className: R$1 ?? 'text-[12px] md:text-[16px]',
                        style: { ...(L ?? { fontFamily: p }), textAlign: 'right' },
                        children: JSX.jsx(d$5, { getText: (e) => c$1(a, e).dayName.toLocaleUpperCase(e), locales: i }),
                      }),
                      f,
                      JSX.jsx('span', { className: A ?? 'text-[30px] md:text-[40px]', style: E ?? { fontFamily: p }, children: P.day }),
                      f,
                      JSX.jsx('span', {
                        className: R$1 ?? 'text-[12px] md:text-[16px]',
                        style: { ...(L ?? { fontFamily: p }), textAlign: 'left' },
                        children: JSX.jsx(d$5, { getText: (e) => c$1(a, e).monthDisplay, locales: i }),
                      }),
                    ],
                  }),
                  JSX.jsx('div', {
                    className: I ?? 'text-[18px] md:text-[24px]',
                    style: F ?? { color: c, fontFamily: p },
                    children: P.year,
                  }),
                ],
              }),
            O && JSX.jsxs('div', { className: M ?? eb, style: T ?? { color: m, fontFamily: p }, children: ['(', r$6(O), ')'] }),
          ],
        });
  }
  function ew() {
    for (var e = arguments.length, t = Array(e), a = 0; a < e; a++) t[a] = arguments[a];
    return QP($$2(t));
  }
  function ej(e) {
    let { hideAnnouncement: t, customAnnouncementText: a, locales: n, className: s, style: l } = e;
    return !0 !== t && a
      ? JSX.jsx('div', {
          className: ew(s, 'mx-auto md:max-w-[560px]'),
          style: { whiteSpace: 'pre-line', ...l },
          children: JSX.jsx(d$5, { field: a, locales: n }),
        })
      : null;
  }
  function ek(e) {
    let { thankYouNote: t, locales: a, className: n, style: s, show: l, data: i } = e;
    return b$3(l, i) && t
      ? JSX.jsx('span', {
          className: ew('whitespace-pre-line flex flex-col items-center gap-1', n, 'mx-auto md:max-w-[560px]'),
          style: s,
          children: JSX.jsx(d$5, { field: t, locales: a }),
        })
      : null;
  }
  function eN(e) {
    let {
      showFamilyInfo: t,
      data: a,
      firstPerson: n,
      secondPerson: s,
      locales: l,
      dt: i,
      className: c = 'relative grid grid-cols-2 gap-2 md:gap-3 text-center',
      style: m,
      sideClassName: p = 'flex flex-col gap-1.5',
      parentTitleClassName: u,
      parentTitleStyle: f,
      nameClassName: h = 'text-[13px] md:text-[23px] [overflow-wrap:anywhere]',
      nameStyle: g,
      nameStyleForSide: x,
      firstSideRef: b,
      secondSideRef: y,
      addressClassName: _ = 'mt-1 text-[11px] md:text-[18px] tracking-normal w-[90%] md:w-[80%] mx-auto flex flex-col',
      addressStyle: v,
      divider: w,
      renderAddress: j,
      sponsorAlign: k,
    } = e;
    if (!C$2(t, a)) return null;
    let N = `${h.replace(/\bwhitespace-nowrap\b/g, '')} [overflow-wrap:anywhere]`,
      C = (e, t) => !Z$2(e) || !!t,
      $ = C(n.fatherField, n.father) || C(s.fatherField, s.father),
      z = C(n.motherField, n.mother) || C(s.motherField, s.mother),
      S = (e, t) => {
        let a = x?.(t),
          n = a ? { ...g, ...a } : g,
          s = (e, t, a) =>
            Z$2(e)
              ? t
                ? JSX.jsx('span', { className: N, style: n, children: t })
                : a
                ? JSX.jsx('span', { 'aria-hidden': 'true' })
                : null
              : JSX.jsx('span', { className: N, style: n, children: i(e) }),
          l = j
            ? j(e, t)
            : e.address
            ? JSX.jsx('div', { className: `whitespace-pre-line [overflow-wrap:anywhere] ${_}`, style: v, children: i(e.address) })
            : null;
        return JSX.jsxs('div', {
          className: p,
          ref: t ? b : y,
          children: [
            JSX.jsx('span', { className: u, style: f, children: i(e.parentTitle, 'inline') }),
            s(e.fatherField, e.father, $),
            s(e.motherField, e.mother, z),
            l,
          ],
        });
      };
    ({ ...g, ...x?.(!0) });
    (k ??
      (function () {
        for (var e = arguments.length, t = Array(e), a = 0; a < e; a++) t[a] = arguments[a];
        let r = t
          .join(' ')
          .split(/\s+/)
          .filter((e) => e && !e.includes(':'));
        return r.includes('text-center')
          ? 'center'
          : r.some((e) => ['text-start', 'text-left', 'justify-items-start', 'items-start'].includes(e))
          ? 'start'
          : 'center';
      })(c, p)) === 'start'
      ? 'items-start text-start'
      : 'items-center text-center';
    let E = null;
    return JSX.jsxs('div', { className: c, style: m, children: [S(n, !0), w, S(s, !1), E] });
  }
  function e$(e) {
    let {
      galleryImages: t,
      weddingAlbum: a,
      locales: n,
      dt: s,
      onImageClick: l,
      layout: i = 'grid',
      maxVisible: c = 4,
      className: m,
      style: p,
      titleClassName: u,
      titleStyle: f,
      gridClassName: h = 'grid grid-cols-2 gap-3 md:gap-4',
      cardClassName: g = 'group relative aspect-square cursor-pointer overflow-hidden rounded-xl',
      cardStyle: x,
      overflowClassName: b = 'absolute inset-0 flex items-center justify-center bg-black/55',
      gridWrapperClassName: y = 'mt-6 w-full max-w-[432px] md:max-w-[600px]',
      altPrefix: _ = 'Wedding photo',
      show: v,
      data: w,
      isRtl: j = !1,
    } = e;
    return V(v, w) && t.length
      ? JSX.jsxs('div', {
          className: m,
          style: p,
          children: [
            A$3(a, n) && JSX.jsx('h2', { className: u, style: f, children: s(a) }),
            JSX.jsx(eA, { galleryImages: t, onImageClick: l, altPrefix: _, gridWrapperClassName: y, isRtl: j }),
          ],
        })
      : null;
  }
  let eL = 2 / 3;
  function eA(e) {
    let { galleryImages: t, onImageClick: a, altPrefix: s, gridWrapperClassName: l, isRtl: i = !1 } = e,
      [o, d] = React.useState(0),
      c = t.length,
      m = React.useRef(null),
      p = React.useRef(null),
      [u, f] = React.useState(!1),
      [h, g] = React.useState(!1),
      [x, b] = React.useState(!1),
      y = React.useRef(null),
      [_, v] = React.useState({}),
      w = React.useCallback((e, t) => {
        if (!t.naturalWidth || !t.naturalHeight) return;
        let a = t.naturalWidth / t.naturalHeight;
        v((t) => (t[e] ? t : { ...t, [e]: a }));
      }, []),
      j = React.useCallback(() => d((e) => (e + 1) % c), [c]),
      k = React.useCallback(() => d((e) => (e - 1 + c) % c), [c]),
      N = React.useCallback(() => {
        g(!0), y.current && clearTimeout(y.current), (y.current = setTimeout(() => g(!1), 6e3));
      }, []);
    React.useEffect(() => {
      let e = window.matchMedia('(prefers-reduced-motion: reduce)');
      b(e.matches);
      let t = (e) => b(e.matches);
      return e.addEventListener('change', t), () => e.removeEventListener('change', t);
    }, []),
      React.useEffect(() => {
        let e = p.current;
        if (!e) return;
        let t = new IntersectionObserver(
          (e) => {
            let [t] = e;
            return f(t.isIntersecting);
          },
          { threshold: 0, rootMargin: '300px 0px' }
        );
        return t.observe(e), () => t.disconnect();
      }, []),
      React.useEffect(() => {
        if (c <= 1 || x || !u || h) return;
        let e = setInterval(j, 4500);
        return () => clearInterval(e);
      }, [c, x, u, h, j]),
      React.useEffect(
        () => () => {
          y.current && clearTimeout(y.current);
        },
        []
      );
    let C = React.useCallback((e) => {
        m.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
      }, []),
      $ = React.useCallback(
        (e) => {
          if (!m.current) return;
          let t = e.changedTouches[0].clientX - m.current.x,
            a = Math.abs(e.changedTouches[0].clientY - m.current.y);
          (m.current = null), Math.abs(t) > 50 && Math.abs(t) > a && ((i ? t > 0 : t < 0) ? j() : k(), N());
        },
        [j, k, i, N]
      ),
      z = React.useCallback(
        (e) => {
          let t = e - o;
          return t > c / 2 ? t - c : t < -c / 2 ? t + c : t;
        },
        [o, c]
      );
    return JSX.jsxs('div', {
      ref: p,
      className: l,
      onMouseEnter: () => {
        y.current && clearTimeout(y.current), g(!0);
      },
      onMouseLeave: () => g(!1),
      children: [
        JSX.jsxs('div', {
          className: 'relative h-[340px] md:h-[520px] touch-pan-y',
          onTouchStart: C,
          onTouchEnd: $,
          children: [
            c > 1 &&
              JSX.jsx('button', {
                type: 'button',
                'aria-label': i ? 'Next photo' : 'Previous photo',
                className:
                  'hidden md:flex absolute left-0 top-1/2 -translate-y-1/2 z-[200] w-8 h-8 items-center justify-center rounded-full bg-base-200/60 hover:bg-base-200 transition-colors',
                onClick: () => {
                  N(), (i ? j : k)();
                },
                children: JSX.jsx('svg', {
                  className: 'w-4 h-4',
                  fill: 'none',
                  stroke: 'currentColor',
                  strokeWidth: 2.5,
                  viewBox: '0 0 24 24',
                  children: JSX.jsx('path', { strokeLinecap: 'round', strokeLinejoin: 'round', d: 'M15.75 19.5L8.25 12l7.5-7.5' }),
                }),
              }),
            c > 1 &&
              JSX.jsx('button', {
                type: 'button',
                'aria-label': i ? 'Previous photo' : 'Next photo',
                className:
                  'hidden md:flex absolute right-0 top-1/2 -translate-y-1/2 z-[200] w-8 h-8 items-center justify-center rounded-full bg-base-200/60 hover:bg-base-200 transition-colors',
                onClick: () => {
                  N(), (i ? k : j)();
                },
                children: JSX.jsx('svg', {
                  className: 'w-4 h-4',
                  fill: 'none',
                  stroke: 'currentColor',
                  strokeWidth: 2.5,
                  viewBox: '0 0 24 24',
                  children: JSX.jsx('path', { strokeLinecap: 'round', strokeLinejoin: 'round', d: 'M8.25 4.5l7.5 7.5-7.5 7.5' }),
                }),
              }),
            JSX.jsx('div', {
              className: 'relative w-full h-full flex items-center justify-center',
              style: { perspective: '1000px' },
              children: t.map((e, n) => {
                let l = z(n),
                  o = Math.abs(l),
                  c = 0 === l,
                  m = i ? -1 : 1,
                  p = Math.max(0.7, 1 - 0.15 * o),
                  u = Math.max(0.3, 1 - 0.25 * o),
                  f = t[n];
                return JSX.jsx(
                  'div',
                  {
                    className: `absolute h-[92%] rounded-2xl overflow-hidden shadow-xl cursor-pointer transition-all ease-in-out ${
                      c ? 'ring-2 ring-white/30' : ''
                    }`,
                    style: {
                      aspectRatio: Math.min(1.2, Math.max(0.5, _[n] ?? eL)),
                      transitionDuration: '1100ms',
                      transform: `translateX(${60 * l * m}%) translateZ(${-(150 * o)}px) rotateY(${45 * l * m}deg) scale(${p})`,
                      opacity: u,
                      zIndex: 100 - o,
                    },
                    onClick: () => {
                      c ? a(n) : (d(n), N());
                    },
                    children: JSX.jsx('img', {
                      src: n$a(f),
                      alt: `${s} ${n + 1}`,
                      className: 'h-full w-full object-cover',
                      style: s$7(f),
                      onLoad: (e) => w(n, e.currentTarget),
                    }),
                  },
                  `cover-${n}`
                );
              }),
            }),
          ],
        }),
        c > 1 &&
          (c <= 7
            ? JSX.jsx('div', {
                className: 'flex justify-center gap-1.5 mt-3',
                children: t.map((e, t) =>
                  JSX.jsx(
                    'button',
                    {
                      type: 'button',
                      'aria-label': `Go to photo ${t + 1}`,
                      className: `rounded-full transition-all duration-300 ${
                        t === o ? 'w-6 h-2 bg-current opacity-70' : 'w-2 h-2 bg-current opacity-25 hover:opacity-40'
                      }`,
                      onClick: () => {
                        d(t), N();
                      },
                    },
                    t
                  )
                ),
              })
            : JSX.jsx('div', {
                className: 'flex justify-center mt-3',
                children: JSX.jsxs('span', { className: 'text-sm tabular-nums opacity-60', children: [o + 1, ' / ', c] }),
              })),
      ],
    });
  }
  function eI(e) {
    let {
        firstPerson: t,
        secondPerson: a,
        brideFirst: s,
        dt: l,
        className: i = 'relative flex w-full min-w-0 flex-col items-center text-center gap-3 md:gap-4',
        style: d,
        nameClassName: c = 'w-[80%] min-h-[80px] flex items-center justify-center',
        nameStyle: m,
        birthOrderClassName: p = 'text-xs uppercase tracking-[0.2em]',
        birthOrderStyle: u,
        separator: f = JSX.jsx('div', { className: 'text-[35px] md:text-[48px]', children: '&' }),
        baseSizeMobile: h = 40,
        baseSizeTablet: g = 64,
        minSize: x,
        nameLeadingClassName: b = 'leading-[50px] md:leading-[100px]',
      } = e,
      y = React.useRef(null),
      _ = React.useRef(null),
      v = c,
      w = m?.textTransform === 'uppercase' || /(?:^|\s)uppercase(?:\s|$)/.test(c),
      j = (e) => (w ? (e || '').toUpperCase() : e || ''),
      k = React.useMemo(
        () => ({
          fontFamily: 'string' == typeof m?.fontFamily ? m.fontFamily : void 0,
          fontWeight: m?.fontWeight,
          letterSpacing:
            'string' == typeof m?.letterSpacing ? m.letterSpacing : m?.letterSpacing !== void 0 ? `${m.letterSpacing}px` : void 0,
        }),
        [m?.fontFamily, m?.fontWeight, m?.letterSpacing]
      ),
      N = Math.min(x ?? Math.max(12, 0.5 * h), w ? 16 : 24),
      C = React.useMemo(() => ({ minSize: N }), [N]),
      $ = Math.min(s$6(j(t.fullName), h, g, s ? _ : y, k, C), s$6(j(a.fullName), h, g, s ? y : _, k, C)),
      [z, S] = React.useState(!1),
      R = j(t.fullName),
      L = j(a.fullName);
    React.useLayoutEffect(() => {
      let e = () => {
        S(
          [
            [s ? _ : y, R],
            [s ? y : _, L],
          ].some((e) => {
            let [t, a] = e,
              r = t.current?.offsetWidth ?? 0;
            return !!a && r > 0 && n$9(a, $, k) > r;
          })
        );
      };
      e();
      let t = !1;
      return (
        document.fonts?.ready.then(() => !t && e()),
        window.addEventListener('resize', e),
        () => {
          (t = !0), window.removeEventListener('resize', e);
        }
      );
    }, [$, R, L, s, k]);
    let A = `${b} whitespace-nowrap`,
      E = P(t.fullName),
      I = P(a.fullName);
    return JSX.jsxs('div', {
      'data-keep-width': '',
      className: `w-full min-w-0 ${i}`,
      style: d,
      children: [
        E &&
          JSX.jsxs(JSX.Fragment, {
            children: [
              JSX.jsx('h3', { ref: s ? _ : y, className: `${v} ${A}`, style: { fontSize: `${$}px`, ...m }, children: t.fullName }),
              JSX.jsx('div', { className: p, style: u, children: l(t.birthOrder, 'inline') }),
            ],
          }),
        E && I && f,
        I &&
          JSX.jsxs(JSX.Fragment, {
            children: [
              JSX.jsx('h3', { ref: s ? y : _, className: `${v} ${A}`, style: { fontSize: `${$}px`, ...m }, children: a.fullName }),
              JSX.jsx('div', { className: p, style: u, children: l(a.birthOrder, 'inline') }),
            ],
          }),
      ],
    });
  }
  let eG = { vi: ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'] },
    eY = Date.UTC(2024, 0, 1),
    eV = new Map();
  function e9(e) {
    e = { ...e, year: 2027, month: 1, day: 22 };
    let {
        year: t,
        month: a,
        day: n,
        highlightColor: s,
        textColor: l,
        locale: i = 'vi',
        className: o,
        headerDivider: c,
        dayHeaderDivider: m,
        showBorder: p = !0,
        titleClassName: u,
        titleStyle: f,
        highlightImageSrc: h,
        highlightImageTextColor: g,
        dir: x,
      } = e,
      b = (new Date(t, a - 1, 1).getDay() + 6) % 7,
      y = new Date(t, a, 0).getDate(),
      _ = (function (e) {
        let t,
          a = eG[e];
        if (a) return a;
        let r = eV.get(e);
        if (r) return r;
        try {
          let a = j3(e, { weekday: 'short', timeZone: 'UTC' });
          t = Array.from({ length: 7 }, (e, t) => a.format(new Date(eY + 864e5 * t)));
        } catch {
          t = eG.en;
        }
        return eV.set(e, t), t;
      })(i),
      v = [];
    for (let e = 0; e < b; e++) v.push(null);
    for (let e = 1; e <= y; e++) v.push(e);
    let w = `color-mix(in srgb, ${s} 27%, transparent)`,
      j = !(function (e) {
        let t = e.replace('#', '');
        if (3 !== t.length && 6 !== t.length) return !1;
        let a = t,
          r = parseInt(a.slice(0, 2), 16);
        return (0.299 * r + 0.587 * parseInt(a.slice(2, 4), 16) + 0.114 * parseInt(a.slice(4, 6), 16)) / 255 > 0.6;
      })(s)
        ? '#fff'
        : '#333';
    return JSX.jsxs('div', {
      dir: x,
      'data-keep-width': '',
      className: `w-full max-w-[280px] md:max-w-[310px] mx-auto rounded-lg overflow-hidden ${p ? 'border' : ''} ${o || ''}`,
      style: { borderColor: p ? w : void 0, color: l ?? s },
      children: [
        JSX.jsx('div', {
          className: `text-center py-2.5 text-[13px] md:text-[14px] font-semibold tracking-wide ${c ? '' : 'border-b'} ${u ?? ''}`,
          style: c ? { ...f } : { borderColor: w, ...f },
          children: (function (e, t, a) {
            switch (a) {
              case 'vi':
                return `Th\xe1ng ${t} / ${e}`;
            }
          })(t, a, i),
        }),
        !1,
        JSX.jsx('div', {
          className: `grid grid-cols-7 ${m ? '' : 'border-b-2'}`,
          style: m ? {} : { borderColor: s },
          children: _.map((e, t) =>
            JSX.jsx('div', { className: 'text-center py-1.5 text-[10px] md:text-[11px] font-medium opacity-60', children: e }, t)
          ),
        }),
        !1,
        JSX.jsx('div', {
          className: 'grid grid-cols-7 gap-y-0.5 px-1 py-2',
          children: v.map((e, t) =>
            JSX.jsx(
              'div',
              {
                className: 'flex items-center justify-center h-[30px] md:h-[34px]',
                children:
                  e === 22 || e === 23
                    ? JSX.jsxs('div', {
                        className: 'wedding-date-heart relative w-[26px] h-[24px] md:w-[30px] md:h-[28px] flex items-center justify-center',
                        'aria-label': `${e} tháng 1 năm 2027 — ngày cưới`,
                        children: [
                          JSX.jsx('svg', {
                            viewBox: '0 0 24 22',
                            className: 'absolute inset-0 w-full h-full drop-shadow-sm',
                            fill: s,
                            children: JSX.jsx('path', {
                              d: 'M12 21C12 21 1.5 13.5 1.5 7.5C1.5 4.46 3.96 2 7 2C8.76 2 10.35 2.81 11.4 4.09L12 4.8L12.6 4.09C13.65 2.81 15.24 2 17 2C20.04 2 22.5 4.46 22.5 7.5C22.5 13.5 12 21 12 21Z',
                            }),
                          }),
                          JSX.jsx('span', {
                            className: 'relative z-10 text-[11px] md:text-[12px] font-bold',
                            style: { color: h ? g ?? '#fff' : j },
                            children: e,
                          }),
                        ],
                      })
                    : null !== e
                    ? JSX.jsx('span', { className: 'text-[12px] md:text-[13px]', children: e })
                    : null,
              },
              t
            )
          ),
        }),
      ],
    });
  }
  function te(e) {
    let { calendarUrl: t, className: a, style: n, children: s, joinPrev: i } = e,
      o = c$2();
    return JSX.jsx('a', {
      href: t,
      target: '_blank',
      rel: 'noopener noreferrer',
      onClick: (e) => {
        '#' === t && (e.preventDefault(), alert(o('calendarError')));
      },
      className: a,
      style: n,
      ...(i ? {} : {}),
      children: s,
    });
  }
  let ta = {
      vi: {
        days: 'ng\xe0y',
        hours: 'giờ',
        minutes: 'ph\xfat',
        seconds: 'gi\xe2y',
        past: 'Đ\xe3 diễn ra',
        invalid: 'Ng\xe0y kh\xf4ng hợp lệ',
        error: 'Lỗi t\xednh to\xe1n',
        loading: 'Đang t\xednh to\xe1n...',
      },
    },
    tr = (e) => ta[e] || ta[r$7],
    tn = function (e) {
      let { data: t, className: a, style: s, onPastDate: l } = e,
        [i, o] = React.useState(null),
        [c, m] = React.useState(''),
        [p, u] = React.useState(!1),
        f = t.date,
        h = t.time,
        g = t.timezone || 'Asia/Ho_Chi_Minh',
        x = _$2(t.activeLocales),
        b = x[0],
        y = x.length > 1;
      if (
        (React.useEffect(() => {
          let e = tr(b),
            t = () => {
              try {
                let t = $e0$1(`${f} ${h}`);
                isNaN(t.getTime());
                let a = new Date(),
                  r = t.getTime() - a.getTime();
                r > 0
                  ? (o({
                      days: Math.floor(r / 864e5),
                      hours: Math.floor((r % 864e5) / 36e5),
                      minutes: Math.floor((r % 36e5) / 6e4),
                      seconds: Math.floor((r % 6e4) / 1e3),
                    }),
                    m(''),
                    p && (u(!1), l?.(!1)))
                  : (o(null), m(e.past), p || (u(!0), l?.(!0)));
              } catch (t) {
                console.error('Error in countdown calculation:', t), o(null), m(e.error);
              }
            };
          t();
          let a = setInterval(t, 1e3);
          return () => {
            clearInterval(a);
          };
        }, [f, h, g, p, l, b]),
        c)
      )
        return JSX.jsx('p', { className: a, style: s, children: c });
      if (!i) return JSX.jsx('p', { className: a, style: s, children: tr(b).loading });
      let _ = (e) => {
        let t = tr(e);
        return `${i.days} ${1 === i.days && t.daysOne ? t.daysOne : t.days} ${i.hours} ${t.hours} ${i.minutes} ${t.minutes} ${i.seconds} ${
          t.seconds
        }`;
      };
      if (!y) return JSX.jsx('p', { className: a, style: s, children: _(x[0]) });
      let v = R(x.map(_));
      return JSX.jsx('div', {
        className: a,
        style: s,
        children: v.map((e, t) => JSX.jsx('p', { className: t > 0 ? 'text-[0.85em] opacity-70' : '', children: e }, t)),
      });
    },
    ts = JSX.jsx('div', { className: 'w-[2px] h-6 md:h-8 bg-current opacity-50' });
  function tl(e) {
    var t;
    let {
        data: a,
        locales: s,
        dt: l,
        partyDate: i,
        lunarDate: d,
        calendarUrl: m,
        className: p = 'flex flex-col items-center gap-4 md:gap-5 text-center',
        style: f,
        titleClassName: h = 'font-normal uppercase text-[16px] md:text-[20px] flex flex-col items-center',
        titleStyle: g,
        timeClassName: x = 'text-[20px] md:text-[30px]',
        timeStyle: y,
        datePartClassName: _ = 'text-[12px] md:text-[16px] uppercase',
        datePartStyle: v,
        dayClassName: w = 'text-[30px] md:text-[40px]',
        dayStyle: j,
        yearClassName: k = 'text-[18px] md:text-[24px]',
        yearStyle: N,
        lunarClassName: C = eb,
        lunarStyle: $,
        dateRowClassName: z = 'flex items-center gap-6',
        dateDivider: S = ts,
        dateRowLeading: R,
        dateRowTrailing: L,
        dateLayout: A,
        timeLabelClassName: E = 'text-xs uppercase tracking-wider',
        timeLabelStyle: I,
        timeValueClassName: F = 'text-lg md:text-xl font-medium mt-1',
        timeValueStyle: M,
        countdownTitleClassName: T,
        countdownTitleStyle: B,
        countdownClassName: P = 'text-sm md:text-lg',
        countdownStyle: D,
        calendarButtonClassName:
          O = 'mt-4 inline-flex items-center justify-center rounded-full px-6 py-2 text-sm font-semibold transition-transform hover:scale-[1.03]',
        calendarButtonStyle: U,
        countdownFirst: q = !1,
        showMiniCalendar: H = !0,
        showCalendarButton: W = !0,
        calendarHighlightColor: K,
        calendarTextColor: G,
        calendarWrapperClassName: Y,
        calendarWrapperStyle: V,
        calendarShowBorder: Q = !0,
        calendarTitleClassName: J,
        calendarTitleStyle: Z,
        calendarClassName: X,
        calendarDir: ee,
        calendarHeaderDivider: et,
        calendarDayHeaderDivider: ea,
        calendarFrameImgSrc: er,
        calendarFrameExtend: en = 50,
        calendarHighlightImageSrc: es,
        calendarHighlightImageTextColor: el,
        show: ei,
      } = e,
      [eo, ed] = React.useState(!1);
    if (!1 === ei) return null;
    let ec = $$4(a.date),
      em =
        !1 !== a.showReceptionTimes && (a.guestReceptionTime || a.banquetTime || a.time)
          ? JSX.jsxs('div', {
              className: 'flex items-center justify-center gap-8 mt-4',
              children: [
                a.guestReceptionTime &&
                  JSX.jsxs('div', {
                    className: 'flex flex-col items-center',
                    children: [
                      JSX.jsx('span', { className: E, style: I, children: l(a.guestReception ?? d$6.guestReception) }),
                      JSX.jsx('span', { className: F, style: M, children: d$4(a.guestReceptionTime, a.timeFormat) }),
                    ],
                  }),
                (a.banquetTime || a.time) &&
                  JSX.jsxs('div', {
                    className: 'flex flex-col items-center',
                    children: [
                      JSX.jsx('span', { className: E, style: I, children: l(a.partyStart ?? d$6.partyStart) }),
                      JSX.jsx('span', { className: F, style: M, children: d$4(a.banquetTime ?? a.time, a.timeFormat) }),
                    ],
                  }),
              ],
            })
          : null,
      ep =
        !eo && !1 !== (t = a).showCountdown && t.date && t.time
          ? JSX.jsxs('div', {
              className: 'flex items-center justify-center flex-col mt-4',
              children: [
                JSX.jsx(b$2, { field: a.countdown ?? d$6.countdown, locales: s, className: T, style: B, display: 'inline' }),
                JSX.jsx('div', {
                  className: `text-center mt-2 ${P}`,
                  style: D,
                  children: JSX.jsx(tn, { data: a, onPastDate: ed }),
                }),
              ],
            })
          : null;
    return JSX.jsxs('div', {
      className: p,
      style: f,
      'data-part': 'reception',
      children: [
        JSX.jsx(b$2, { as: 'h3', field: a.receptionAt ?? d$6.receptionAt, locales: s, className: h, style: g }),
        JSX.jsxs(JSX.Fragment, {
          children: [
            JSX.jsxs('div', {
              className: x$2(x),
              style: y,
              children: [
                JSX.jsx('span', { children: d$4(a.time, a.timeFormat) }),
                JSX.jsx('span', {
                  children: ec && JSX.jsx(d$5, { getText: (e) => c$1(a.date, e).dayName.toLocaleUpperCase(e), locales: s }),
                }),
              ],
            }),
            ec &&
              JSX.jsxs('div', {
                className: z,
                style: v,
                children: [
                  R,
                  JSX.jsx('span', { className: w, style: j, children: i.day }),
                  S,
                  JSX.jsxs('div', {
                    className: 'flex flex-col items-start justify-center gap-1 text-left',
                    children: [
                      JSX.jsx('span', {
                        className: _,
                        style: v,
                        children: JSX.jsx(d$5, { getText: (e) => c$1(a.date, e).monthDisplay, locales: s }),
                      }),
                      JSX.jsx('span', { className: k, style: N, children: i.year }),
                    ],
                  }),
                  L,
                ],
              }),
          ],
        }),
        d && JSX.jsxs('div', { className: C, style: $, children: ['(', r$6(d), ')'] }),
        q && ep,
        em,
        !q && ep,
        H &&
          ec &&
          (() => {
            let e = K || j?.color || g?.color || U?.color || $?.color || D?.color || f?.color || '#333',
              t = (t) =>
                JSX.jsx(e9, {
                  year: parseInt(i.year),
                  month: parseInt(i.month),
                  day: parseInt(i.day),
                  highlightColor: e,
                  textColor: G,
                  locale: s[0],
                  dir: ee,
                  headerDivider: et,
                  dayHeaderDivider: ea,
                  showBorder: Q,
                  titleClassName: J,
                  titleStyle: Z,
                  highlightImageSrc: es,
                  highlightImageTextColor: el,
                  className: [t, X].filter(Boolean).join(' ') || void 0,
                });
            return JSX.jsx('div', { className: Y, style: V, children: t() });
          })(),
        W &&
          JSX.jsx(te, {
            calendarUrl: m,
            className: O,
            style: U,
            joinPrev: !0,
            children: l(a.addToCalendar ?? d$6.addToCalendar, 'inline'),
          }),
      ],
    });
  }
  function ti(e) {
    let {
        events: t,
        show: a,
        data: n,
        locales: s,
        title: l,
        containerClassName: i = 'relative flex flex-col gap-8 md:gap-10 px-3 md:px-6 pt-12 md:pt-16',
        titleClassName: m = 'uppercase font-normal text-[20px] md:text-[26px] text-center',
        titleStyle: p,
        primaryColor: f,
        secondaryColor: h,
        timeColor: g,
        connectorColor: x,
        fontFamily: y,
        font: _,
        eventClassName: v = 'pt-0.5 text-start text-[17px] md:text-[19px] font-medium leading-snug',
        timeClassName: w = 'text-[16px] md:text-[17px]',
        icons: j,
        iconGutter: k = '12px',
        iconRoom: N = '12px',
        iconRtl: C,
        iconColumn: $ = 'time',
        timeFormat: z,
      } = e,
      S = t ?? n?.timelineEvents ?? [];
    if (!k$1({ showTimeline: a ?? n?.showTimeline, timelineEvents: S })) return null;
    let L = new Map();
    if (j && j.length > 0) {
      let e = Math.min(S.length, j.length),
        t = Math.floor((S.length - e) / 2);
      for (let a = 0; a < e; a++) L.set(t + a, j[a]);
    }
    L.has(0) || L.has(S.length - 1);
    let E = C ?? H(),
      I = 'label' === $,
      F = v,
      M = _ ?? y,
      T = l ?? d$6.timelineTitle,
      B = { ...p, fontFamily: p?.fontFamily ?? M },
      P = { color: g ?? f, fontFamily: M },
      D = { color: h, fontFamily: M },
      O = { backgroundColor: f, boxShadow: `0 0 0 2px color-mix(in srgb, ${f} 13%, transparent)` },
      U = { backgroundColor: x ?? `color-mix(in srgb, ${f} 40%, transparent)` };
    return JSX.jsxs('div', {
      className: i,
      children: [
        JSX.jsx(b$2, { field: T, locales: s, className: m, style: B, display: 'stack' }),
        JSX.jsx('ol', {
          dir: E ? 'rtl' : void 0,
          className:
            'relative mx-auto grid w-full max-w-[460px] grid-cols-[minmax(0,1fr)_16px_minmax(0,1fr)] items-center gap-x-6 md:gap-x-8 gap-y-8 md:gap-y-10',
          style: { ...(M ? { fontFamily: M } : void 0), ...void 0 },
          children: S.map((e, t) => {
            let a = t === S.length - 1,
              n = L.get(t);
            return JSX.jsxs(
              'li',
              {
                className: 'contents',
                children: [
                  JSX.jsx('span', {
                    className: `pt-0.5 ${E ? 'text-left' : 'text-right'} ${w} tabular-nums tracking-wide leading-snug`,
                    style: P,
                    children:
                      null == n || I
                        ? d$4(e.time, z)
                        : JSX.jsxs('span', {
                            className: 'relative inline-block',
                            children: [
                              JSX.jsx('span', {
                                'aria-hidden': !0,
                                className: `absolute top-1/2 flex w-max items-center justify-center ${'-translate-y-1/2'} ${
                                  E ? 'left-full' : 'right-full'
                                }`,
                                style: E ? { marginLeft: k } : { marginRight: k },
                                children: n,
                              }),
                              d$4(e.time, z),
                            ],
                          }),
                  }),
                  JSX.jsxs('span', {
                    'aria-hidden': !0,
                    className: 'relative flex items-center justify-center self-stretch',
                    children: [
                      JSX.jsx('span', {
                        className: `absolute left-1/2 -translate-x-1/2 w-px ${0 === t ? 'top-1/2' : '-top-8 md:-top-10'} ${
                          a ? 'bottom-1/2' : '-bottom-8 md:-bottom-10'
                        }`,
                        style: U,
                      }),
                      JSX.jsx('span', { className: 'relative block h-2.5 w-2.5 rounded-full', style: O }),
                    ],
                  }),
                  JSX.jsxs('span', {
                    className: I ? `relative ${F}` : F,
                    style: D,
                    children: [!1, JSX.jsx(d$5, { field: e.label, locales: s, display: 'stack', stackAlign: 'start' })],
                  }),
                ],
              },
              e.id
            );
          }),
        }),
      ],
    });
  }
  function tm(e) {
    let {
      children: t,
      borderClassName: a = '',
      cardClassName: n = '',
      cardStyle: s,
      outerClassName: l = '',
      outerStyle: i,
      dir: o,
      'data-testid': d,
    } = e;
    return JSX.jsx('div', {
      className: `flex w-full justify-center overflow-x-clip bg-white ${l}`.trim(),
      style: i,
      children: JSX.jsx('div', {
        dir: o,
        className: `relative w-full max-w-[480px] md:max-w-[900px] md:mx-auto overflow-hidden ${a} ${n}`.trim(),
        style: s,
        children: t,
      }),
    });
  }
  var $e16$1 = i$7;

  let r$1 = {
      couple: '"Baskerville", "Times New Roman", serif',
      ampersand: '"Baskerville", "Times New Roman", serif',
      accent: '"Lora", "Times New Roman", serif',
    },
    n$1 = {
      background: 'linear-gradient(to bottom right, #fff1f2, #fce7f3, #f5d0fe)',
      cardBg: 'rgba(255, 255, 255, 0.95)',
      textPrimary: '#1f2937',
      textSecondary: 'rgba(31, 41, 55, 0.7)',
      accent: '#f43f5e',
      dividerFrom: 'transparent',
      dividerTo: 'rgba(244, 63, 94, 0.5)',
      buttonBg: '#f43f5e',
      buttonText: '#ffffff',
      guestBoxBg: 'rgba(255, 255, 255, 0.6)',
      guestBoxBorder: 'rgba(244, 63, 94, 0.3)',
      particleColors: ['#f43f5e', '#ec4899', '#a855f7', '#FFB6C1'],
      particleType: 'hearts',
    };

  function s(e) {
    let t = e?.eventHeading ?? e?.greetingHeader;
    return 'string' == typeof t ? t : void 0;
  }
  let l = { en: 'Save The Date', wedding: {}, engagement: {} };
  function p$1(e) {
    return e;
  }
  function u$1(e) {
    let t = arguments.length > 1 && void 0 !== arguments[1] ? arguments[1] : {};
    return (a, r) => {
      let s = p$1(a),
        i = e.en;
      return t.upper ? i.toLocaleUpperCase(s) : i;
    };
  }
  let f$1 = u$1(l);
  let w$1 = { [s$a.MINIMALISM_DARKRED]: f$1 };
  function $$1(e) {
    let t = arguments.length > 1 && void 0 !== arguments[1] ? arguments[1] : 'vi',
      a = arguments.length > 2 ? arguments[2] : void 0,
      r = e ? w$1[e] : void 0;
    return r ? ('function' == typeof r ? r(t, a) : r) : '';
  }
  function z(e, t) {
    let a = arguments.length > 2 && void 0 !== arguments[2] ? arguments[2] : 'vi';
    return (function (e, t) {
      let a = arguments.length > 2 && void 0 !== arguments[2] ? arguments[2] : 'vi',
        r = arguments.length > 3 ? arguments[3] : void 0;
      if ('' === e) return null;
      if (void 0 !== e && 'string' != typeof e) return $$1(t, a, r) || null;
      let n = e?.trim();
      return n || $$1(t, a, r) || null;
    })(s(e), t, a, e?.partyType);
  }

  var $e0 = z$2;
  var $e2 = u$3;
  var $e7 = l$6;
  var $e12 = d$2;
  var $e16 = S$2;
  var $e17 = E$1;
  var $e23 = s$a;
  var $e25 = b$2;
  var $e29 = d$6;
  var $e30 = f$2;
  var $e33 = K;
  var $e34 = _;
  var $e36 = h$1;
  var $e37 = w$2;
  var $e40 = v$3;
  var $e42 = P;
  var $e45 = k$1;
  var $e48 = z;

  function i() {
    return {};
  }

  let d = {
      paper: '/images/themes/minimalism-dark-red/paper.webp',
      castle: '/images/themes/minimalism-dark-red/castle-background.webp',
      flower2: '/images/themes/minimalism-dark-red/flower2-decoration.webp',
      envelopeBg: '/images/themes/minimalism-dark-red/envelope-background.webp',
      envelopeCover: '/images/themes/minimalism-dark-red/envelope-cover.webp',
    },
    p = {
      primary: '#511419',
      deep: '#590310',
      cream: '#ece4d8',
      creamMuted: 'rgba(236,228,216,0.7)',
      pageBg: '#fff7eb',
      dressTitle: '#511419',
      dressSub: 'rgba(81,20,25,0.8)',
    },
    x = '"Times New Roman", serif',
    f = '"Baskerville", "Times New Roman", serif',
    y$1 = '"The Nautigal", cursive',
    u = '"Viaoda Libre", "The Nautigal", cursive',
    g = '"Cormorant Garamond", "Times New Roman", serif',
    h = {
      backgroundImage: `url("${d.paper}")`,
      backgroundSize: '100% auto',
      backgroundPosition: 'top center',
      mixBlendMode: 'multiply',
      opacity: 0.5,
    },
    w = { color: p.primary, fontFamily: x, fontWeight: 700, fontSize: '20px', letterSpacing: '0.03em' },
    b$1 = 'uppercase text-center relative z-10';
  function N$1(e) {
    let { radiusClass: t } = e;
    return JSX.jsxs(JSX.Fragment, {
      children: [
        JSX.jsx('div', { 'aria-hidden': !0, className: `absolute inset-0 ${t}`, style: { backgroundColor: p.primary } }),
        JSX.jsx('img', {
          src: d.paper,
          alt: '',
          'aria-hidden': !0,
          className: `pointer-events-none absolute inset-0 size-full max-w-none object-cover mix-blend-multiply opacity-40 ${t}`,
        }),
      ],
    });
  }
  function v$1(e) {
    let { className: t, flip: a = !1 } = e;
    return JSX.jsx('img', {
      src: d.castle,
      alt: '',
      'aria-hidden': !0,
      className: `pointer-events-none absolute max-w-none object-contain opacity-[0.1] ${t}`,
      style: a ? { transform: 'scaleY(-1)' } : void 0,
    });
  }
  function C$1(e) {
    let { px: t, className: a, inner: r = '', factor: o = 0.16, parallax: s = !0, dur: i = 5.5, delay: n = 0 } = e;
    return JSX.jsx('span', {
      'aria-hidden': !0,
      ref: s ? t(o, 'translateY({y})', 40) : void 0,
      className: `pointer-events-none absolute block ${a}`,
      style: s ? { willChange: 'transform' } : void 0,
      children: JSX.jsx('span', {
        className: 'block',
        style: { animation: `drFloat ${i}s ease-in-out infinite`, animationDelay: `${n}s`, willChange: 'transform' },
        children: JSX.jsx('img', {
          src: d.flower2,
          alt: '',
          className: `block w-full max-w-none object-contain drop-shadow-[3px_4px_3px_rgba(0,0,0,0.3)] ${r}`,
        }),
      }),
    });
  }
  let j$1 = /*#__PURE__*/ React.memo((e) => {
      let { data: t, isPreview: a = !1, onDataChange: j } = e,
        S = React.useMemo(() => $e36(t || {}), [t]),
        [k, F] = React.useState(!1),
        [T, z] = React.useState(0),
        I = $e30(),
        { activeLocales: B, dt: P, partyDate: R, lunarDate: D, calendarUrl: $, firstPerson: A, secondPerson: L } = $e2(S),
        _ = $e12(S),
        Y = $e48(S, $e23.MINIMALISM_DARKRED, B[0]),
        M = $e7(A, L, { fontFamily: f, fontWeight: 600, baseSizeMobile: 12, baseSizeTablet: 14 }),
        E = S.heroPhoto?.trim(),
        O = !1 !== S.showGallery && (S.galleryImages?.length ?? 0) > 0,
        W = !1 !== S.showParty && $e37(S, B),
        V = !1 !== S.showBank && $e16(S);
      return JSX.jsxs(JSX.Fragment, {
        children: [
          JSX.jsxs(tm, {
            borderClassName: 'md:border md:border-[#51141922]',
            cardClassName: 'isolate',
            cardStyle: { backgroundColor: p.pageBg, color: p.primary },
            children: [
              JSX.jsx('style', { children: '@keyframes drFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-8px)}}' }),
              JSX.jsx('div', { 'aria-hidden': !0, className: 'pointer-events-none absolute inset-0 z-0', style: h }),
              JSX.jsxs('header', {
                className: 'relative z-10 flex flex-col items-center overflow-x-clip px-9 pt-15 pb-14 text-center',
                children: [
                  JSX.jsx(v$1, { className: 'left-1/2 top-[26%] w-[170%] -translate-x-1/2' }),
                  Y &&
                    JSX.jsx('p', {
                      className: 'relative z-10 whitespace-pre-line text-[15px] uppercase md:text-[18px]',
                      style: { fontFamily: g, color: p.deep, letterSpacing: '0.16em', fontWeight: 600, ...i() },
                      children: Y,
                    }),
                  JSX.jsx('div', {
                    className: 'relative z-10 mt-24 w-[82%] max-w-[330px] md:mt-28 md:max-w-[420px]',
                    children: JSX.jsxs('div', {
                      className: 'relative aspect-[333/384]',
                      children: [
                        JSX.jsx('img', {
                          src: d.envelopeBg,
                          alt: '',
                          'aria-hidden': !0,
                          className: 'pointer-events-none absolute inset-0 z-10 w-full max-w-none',
                        }),
                        !1 !== S.showPhotos &&
                          JSX.jsx('div', {
                            className: 'absolute left-[33%] top-[-2%] z-20 w-[64%]',
                            style: { animation: 'drFloat 6.5s ease-in-out infinite', animationDelay: '0.4s', willChange: 'transform' },
                            children: JSX.jsx('div', {
                              className:
                                'aspect-[221/309] rotate-[12deg] border-[7px] border-white bg-white shadow-[2px_2px_4px_rgba(0,0,0,0.25)]',
                              children: JSX.jsx('img', { src: E, alt: '', className: 'h-full w-full object-cover' }),
                            }),
                          }),
                        JSX.jsx(C$1, {
                          px: I,
                          className: '-left-[2%] -top-[12%] z-[25] w-[42%]',
                          inner: 'rotate-[-17deg]',
                          parallax: !1,
                          dur: 5,
                          delay: 0,
                        }),
                        JSX.jsx('img', {
                          src: d.envelopeCover,
                          alt: '',
                          'aria-hidden': !0,
                          className: 'pointer-events-none absolute bottom-0 left-0 z-30 w-full max-w-none',
                        }),
                      ],
                    }),
                  }),
                  JSX.jsxs('div', {
                    className: 'relative z-10 mt-16 flex flex-col items-center gap-[22px] md:mt-20',
                    children: [
                      JSX.jsx('p', {
                        className: 'text-[clamp(38px,11vw,46px)] leading-none md:text-[58px]',
                        style: { fontFamily: u, color: p.primary },
                        children: A.name,
                      }),
                      $e42(A.name) &&
                        $e42(L.name) &&
                        JSX.jsx('span', {
                          'aria-hidden': !0,
                          className:
                            'pointer-events-none absolute top-[37%] -translate-y-1/2 translate-x-[0px] text-[92px] leading-none md:text-[120px]',
                          style: { fontFamily: y$1, color: 'rgba(81,20,25,0.15)' },
                          children: '&',
                        }),
                      JSX.jsx('p', {
                        className: 'text-[clamp(38px,11vw,46px)] leading-none md:text-[58px]',
                        style: { fontFamily: u, color: p.primary },
                        children: L.name,
                      }),
                    ],
                  }),
                ],
              }),
              JSX.jsxs('section', {
                className: `relative z-10 mx-auto w-[88%] max-w-[420px] md:max-w-[560px] ${O ? '' : 'mb-10 md:mb-16'}`,
                children: [
                  JSX.jsx(C$1, { px: I, className: '-right-[22%] bottom-[30%] z-20 w-[40%]', factor: 0.14, dur: 5.5, delay: 0.6 }),
                  JSX.jsxs('div', {
                    className: 'relative overflow-hidden rounded-[13px] px-5 pb-10 pt-9 text-center shadow-[4px_4px_10px_rgba(0,0,0,0.25)]',
                    children: [
                      JSX.jsx(N$1, { radiusClass: 'rounded-[13px]' }),
                      JSX.jsxs('div', {
                        className: 'relative z-10 flex flex-col items-center gap-6',
                        children: [
                          JSX.jsx($e25, {
                            field: S.ceremonyInfoTitle ?? $e29.ceremonyInfoTitle,
                            locales: B,
                            className: b$1,
                            style: { ...w, color: p.cream, fontSize: void 0 },
                            display: 'inline',
                            innerClassName: 'text-[20px]',
                          }),
                          JSX.jsx(eN, {
                            showFamilyInfo: S.showFamilyInfo,
                            data: S,
                            firstPerson: A,
                            secondPerson: L,
                            locales: B,
                            dt: P,
                            className:
                              'relative grid grid-cols-[1fr_auto_1fr] grid-rows-[repeat(4,auto)] justify-center gap-x-8 gap-y-[3px] text-center',
                            sideClassName: 'row-span-4 grid min-w-0 grid-rows-subgrid justify-items-center',
                            style: { color: p.cream, fontFamily: f },
                            nameClassName: 'text-[12px] font-semibold [overflow-wrap:anywhere]',
                            nameStyle: { color: p.cream },
                            parentTitleClassName: 'text-[12px]',
                            parentTitleStyle: { color: p.creamMuted },
                            addressClassName: 'mt-1 flex w-full flex-col whitespace-pre-line text-[10px] leading-tight',
                            addressStyle: { color: p.creamMuted },
                            divider: JSX.jsx('div', {
                              className: 'row-span-4 h-[50px] w-[1px] shrink-0 self-center',
                              style: { backgroundColor: 'rgba(236,228,216,0.4)' },
                            }),
                            firstSideRef: M.firstSideRef,
                            secondSideRef: M.secondSideRef,
                            nameStyleForSide: M.nameStyleForSide,
                          }),
                          JSX.jsx(ej, {
                            hideAnnouncement: S.hideAnnouncement,
                            customAnnouncementText: S.customAnnouncementText,
                            locales: B,
                            className: 'relative flex flex-col gap-1 text-center text-[16px] md:text-[20px]',
                            style: { fontFamily: f, color: p.cream },
                          }),
                          JSX.jsx(eI, {
                            firstPerson: A,
                            secondPerson: L,
                            brideFirst: S.brideFirst,
                            locales: B,
                            dt: P,
                            nameStyle: { fontFamily: u, color: p.cream },
                            nameLeadingClassName: 'leading-[52px] md:leading-[60px]',
                            baseSizeMobile: 43,
                            baseSizeTablet: 46,
                            minSize: 24,
                            birthOrderStyle: { color: p.creamMuted, fontFamily: '"Uchen", "Baskerville", serif', letterSpacing: '0.14em' },
                            birthOrderClassName: 'text-[10px] uppercase',
                            separator: JSX.jsx('div', {
                              className: 'text-[35px]',
                              style: { color: p.cream, fontFamily: '"Ms Madi", cursive' },
                              children: '&',
                            }),
                          }),
                          _.map((e) =>
                            JSX.jsx(
                              ey,
                              {
                                dateLayout: 'stacked',
                                header: e.header,
                                date: e.date,
                                time: e.time,
                                atTimeLabel: S.atTime,
                                timeClassName:
                                  'flex w-full max-w-[180px] md:max-w-[210px] items-center justify-between px-0 text-[13px] md:text-[15px] uppercase',
                                locales: B,
                                primaryColor: p.cream,
                                secondaryColor: p.creamMuted,
                                fontFamily: f,
                                dayStyle: { fontFamily: x, color: p.cream },
                                datePartStyle: { fontFamily: x, color: p.cream },
                                yearStyle: { fontFamily: x, color: p.cream },
                                lunarClassName: 'text-xs md:text-sm uppercase tracking-[0.12em] px-0',
                                divider: JSX.jsx('div', {
                                  className: 'h-[46px] w-px',
                                  style: { backgroundColor: 'rgba(236,228,216,0.45)' },
                                }),
                              },
                              e.id
                            )
                          ),
                        ],
                      }),
                    ],
                  }),
                ],
              }),
              JSX.jsxs('div', {
                className: 'relative z-10 overflow-x-clip',
                children: [
                  O && JSX.jsx(v$1, { className: 'left-1/2 top-[-6%] w-[150%] -translate-x-1/2' }),
                  JSX.jsx(e$, {
                    show: S.showGallery,
                    layout: S.galleryLayout,
                    galleryImages: S.galleryImages ?? [],
                    weddingAlbum: S.weddingAlbum,
                    locales: B,
                    dt: P,
                    onImageClick: (e) => {
                      z(e), F(!0);
                    },
                    className: 'relative z-10 flex flex-col items-center px-6 pb-10 pt-10',
                    titleClassName: b$1,
                    titleStyle: w,
                    gridWrapperClassName: 'relative z-10 mt-5 w-full max-w-[380px] md:max-w-[600px]',
                    gridClassName: 'grid grid-cols-2 gap-4 md:gap-6',
                    cardClassName: 'group relative aspect-square cursor-pointer overflow-hidden rounded-[4px] bg-[#511419]/5',
                  }),
                ],
              }),
              !1 !== S.showParty &&
                JSX.jsxs('section', {
                  className: 'relative z-10 mx-auto mb-4 w-[88%] max-w-[420px] md:max-w-[560px]',
                  children: [
                    JSX.jsx(C$1, { px: I, className: '-left-[18%] top-[10%] z-20 w-[24%]', factor: 0.14, dur: 6, delay: 0.3 }),
                    JSX.jsxs('div', {
                      className: 'relative overflow-hidden rounded-[10px] px-5 py-9 text-center shadow-[4px_4px_10px_rgba(0,0,0,0.25)]',
                      children: [
                        JSX.jsx(N$1, { radiusClass: 'rounded-[10px]' }),
                        JSX.jsxs('div', {
                          className: 'relative z-10 flex flex-col items-center gap-6',
                          children: [
                            JSX.jsx($e25, {
                              field: S.receptionInfoTitle ?? $e29.receptionInfoTitle,
                              locales: B,
                              className: b$1,
                              style: { ...w, color: p.cream, fontSize: void 0 },
                              display: 'inline',
                              innerClassName: 'text-[20px]',
                            }),
                            JSX.jsx(tl, {
                              data: S,
                              locales: B,
                              dt: P,
                              partyDate: R,
                              lunarDate: D,
                              calendarUrl: $,
                              dateLayout: 'stacked',
                              timeClassName:
                                'flex w-full max-w-[130px] items-center justify-between px-0 text-[13px] md:text-[15px] uppercase',
                              dateRowClassName: 'flex items-center justify-center gap-4',
                              dayClassName: 'text-[40px] md:text-[46px] leading-none',
                              showMiniCalendar: !0,
                              calendarHighlightColor: p.primary,
                              calendarShowBorder: !1,
                              calendarClassName: '!max-w-none !w-[280px] md:!w-[330px] mx-auto',
                              calendarWrapperClassName: 'mt-3 mx-auto w-fit max-w-full overflow-hidden rounded-[10px] px-4 pb-4 pt-2',
                              calendarWrapperStyle: { backgroundColor: p.cream },
                              calendarTitleClassName: '!font-normal',
                              calendarTitleStyle: { fontFamily: y$1, color: p.primary, fontSize: '25px' },
                              style: { fontFamily: f, color: p.cream },
                              titleStyle: { color: p.cream, fontFamily: f, textTransform: 'uppercase' },
                              timeStyle: { color: p.creamMuted, fontFamily: f },
                              datePartStyle: { color: p.cream, fontFamily: x },
                              dayStyle: { color: p.cream, fontFamily: x },
                              yearStyle: { color: p.cream, fontFamily: x },
                              lunarClassName: 'text-xs md:text-sm uppercase tracking-[0.12em] px-0',
                              lunarStyle: { color: p.creamMuted, fontFamily: f },
                              timeLabelStyle: { color: p.creamMuted, fontFamily: f },
                              timeValueStyle: { color: p.cream, fontFamily: f },
                              countdownTitleStyle: { color: p.creamMuted, fontFamily: f },
                              countdownStyle: { color: p.cream, fontFamily: f },
                              dateDivider: JSX.jsx('div', {
                                className: 'h-[46px] w-px',
                                style: { backgroundColor: 'rgba(236,228,216,0.45)' },
                              }),
                              calendarButtonClassName: 'mt-3 inline-flex items-center justify-center text-sm underline underline-offset-4',
                              calendarButtonStyle: { color: p.cream, fontFamily: x, background: 'none' },
                            }),
                            !1 !== S.showRsvp &&
                              JSX.jsx(u$6, {
                                invitationId: S.invitationId || '',
                                guestCode: S.guestCode,
                                guestName: S.guestName,
                                isPreview: a,
                                data: { ...S, rsvpButton: $e40(S, B) },
                                buttonClassName:
                                  'inline-flex items-center justify-center rounded-full px-6 py-2 text-sm tracking-wide transition-transform hover:scale-[1.03]',
                                buttonStyle: { backgroundColor: p.cream, color: p.primary, fontFamily: f },
                                showArrow: !1,
                                containerClassName: 'relative z-10 mt-1 flex w-full flex-col items-center justify-center',
                              }),
                          ],
                        }),
                      ],
                    }),
                  ],
                }),
              W &&
                JSX.jsxs('div', {
                  className: 'relative z-10 overflow-x-clip',
                  children: [
                    JSX.jsx(v$1, { className: 'left-1/2 top-[-1%] w-[158%] -translate-x-1/2' }),
                    JSX.jsx($e34, {
                      data: S,
                      colors: {
                        addressBg: 'transparent',
                        addressText: 'rgba(81,20,25,0.8)',
                        labelText: p.primary,
                        borderActive: p.primary,
                        borderInactive: 'rgba(81,20,25,0.5)',
                        mapFallbackText: p.primary,
                      },
                      fontFamily: f,
                      sectionTitleStyle: w,
                      hideMapTitle: !0,
                      venueTitleClassName: 'uppercase text-center',
                      addressClassName:
                        'mx-auto mt-2 max-w-[260px] text-center text-[12px] leading-relaxed md:max-w-[440px] md:text-[14px]',
                      mapClassName: 'mt-3 h-[268px] w-full max-w-[338px] overflow-hidden rounded-[15px] md:h-[380px] md:max-w-[560px]',
                      mapBorderColor: p.primary,
                      className: 'relative z-10 flex w-full flex-col items-center px-6 pb-8 pt-8',
                    }),
                  ],
                }),
              !1,
              $e45(S) &&
                JSX.jsxs('section', {
                  className: 'relative z-10 mx-auto my-4 w-[88%] max-w-[420px] md:max-w-[560px]',
                  children: [
                    JSX.jsx(C$1, { px: I, className: '-right-[16%] -top-[12%] z-20 w-[30%]', factor: 0.12, dur: 5.2, delay: 0.9 }),
                    JSX.jsxs('div', {
                      className: 'relative overflow-hidden rounded-[10px] px-6 py-9 shadow-[4px_4px_10px_rgba(0,0,0,0.25)]',
                      children: [
                        JSX.jsx(N$1, { radiusClass: 'rounded-[10px]' }),
                        JSX.jsx(ti, {
                          events: S.timelineEvents,
                          timeFormat: S.timeFormat,
                          show: S.showTimeline,
                          title: S.timelineTitle,
                          locales: B,
                          primaryColor: p.cream,
                          secondaryColor: p.creamMuted,
                          fontFamily: x,
                          iconGutter: '30px',
                          containerClassName: 'relative z-10 flex flex-col gap-4 px-2',
                          titleClassName: 'uppercase text-center text-[20px]',
                          titleStyle: { color: p.cream, fontFamily: x, fontWeight: 700, letterSpacing: '0.03em' },
                          eventClassName: 'text-[13px] md:text-[15px]',
                        }),
                      ],
                    }),
                  ],
                }),
              !1,
              JSX.jsxs('div', {
                className: 'relative z-10 overflow-x-clip',
                children: [
                  V && JSX.jsx(v$1, { className: 'left-1/2 top-[6%] w-[155%] -translate-x-1/2' }),
                  JSX.jsx(ef, {
                    templateId: $e23.MINIMALISM_DARKRED,
                    show: S.showBank,
                    firstPerson: A,
                    secondPerson: L,
                    brideFirst: S.brideFirst,
                    colors: {
                      primary: p.primary,
                      secondary: '#b58b2f',
                      text: p.primary,
                      background: 'transparent',
                      modalBackground: p.pageBg,
                    },
                    data: S,
                    titleFont: x,
                    sectionTitleTextClassName: 'uppercase text-[20px]',
                    sectionTitleStyle: { fontFamily: x, fontWeight: 700, letterSpacing: '0.03em' },
                    envelopeSize: 'md',
                    className: 'relative z-10 flex flex-col items-center px-6 pb-10 pt-8',
                  }),
                ],
              }),
              JSX.jsx('footer', {
                className: 'relative z-10 flex flex-col items-center px-6 pb-10 text-center',
                children: JSX.jsx(ek, {
                  thankYouNote: S.thankYouNote,
                  show: S.showThankYou,
                  locales: B,
                  className: 'text-[12px] md:text-[13px]',
                  style: { color: p.primary, fontFamily: x },
                }),
              }),
              JSX.jsx('div', {
                className: 'relative z-20 flex items-center justify-center pb-3',
                children: JSX.jsx($e16$1, { color: p.primary, className: '' }),
              }),
              JSX.jsx(i$9, {
                images: S.galleryImages || [],
                initialIndex: T,
                isOpen: k,
                onClose: () => F(!1),
                activeRingColor: p.primary,
              }),
            ],
          }),
          !1,
        ],
      });
    }),
    S = {
      theme: {
        background: 'linear-gradient(to bottom right, #6e1a20, #511419, #380a0e)',
        cardBg: 'rgba(255, 250, 243, 0.96)',
        textPrimary: '#511419',
        textSecondary: 'rgba(81, 20, 25, 0.72)',
        accent: '#511419',
        dividerFrom: 'transparent',
        dividerTo: 'rgba(81, 20, 25, 0.5)',
        buttonBg: '#511419',
        buttonText: '#f3e8de',
        guestBoxBg: 'rgba(81, 20, 25, 0.1)',
        particleColors: ['#7a1f26', '#a8323b', '#c9a24a', '#ece4d8'],
        particleType: 'hearts',
        contentMaxWidthClassName: 'max-w-[300px] md:max-w-[380px] lg:max-w-[440px] mx-auto',
      },
      fonts: { couple: '"Viaoda Libre", "EB Garamond", serif' },
      musicPlayerColor: '#511419',
      decorations: {
        sealType: 'heart',
        cardImages: [
          {
            src: d.flower2,
            className:
              'h-36 md:h-70 lg:h-70 w-auto max-w-none top-[-5%] md:top-[-2%] left-[-10px] md:left-[-10px] -translate-x-[6%] md:-translate-x-[11%] opacity-80 rotate-[25deg]',
            flyOnOpen: !0,
          },
          {
            src: d.flower2,
            className:
              'h-36 md:h-70 lg:h-70 w-auto max-w-none bottom-[-5%] md:bottom-[35%] right-[-10px] md:right-[-10px] translate-x-[6%] md:translate-x-[11%] -scale-x-100 opacity-80 -rotate-[25deg]',
            flyOnOpen: !0,
          },
        ],
        ogCardImages: [
          { src: d.flower2, className: 'w-[440px] top-[-14%] left-[-12%] -translate-x-[10%] -translate-y-[10%] opacity-90 rotate-[25deg]' },
          {
            src: d.flower2,
            className: 'w-[440px] bottom-[-17%] right-[-12%] translate-x-[10%] translate-y-[10%] -scale-x-100 opacity-90 -rotate-[25deg]',
          },
        ],
      },
    };

  function n(e, t) {
    if (!e) return null;
    try {
      let [a, n, o] = e.split('-');
      if (!a || !n || !o) return null;
      let l = parseInt(a, 10),
        s = parseInt(n, 10),
        i = parseInt(o, 10);
      if (isNaN(l) || isNaN(s) || isNaN(i) || s < 1 || s > 12 || i < 1 || i > 31) return null;
      switch (t) {
        case 'vi':
          return `${i} th\xe1ng ${s}, ${l}`;
      }
    } catch {
      return null;
    }
  }

  n$3(Style);
  let b = { 'Viaoda Libre': '/fonts/ViaodaLibre-Regular.ttf' },
    y = { woff2: 'font/woff2', woff: 'font/woff', ttf: 'font/ttf', otf: 'font/otf' };
  function v(e) {
    if (e) return b[(e.split(',')[0]?.trim() ?? '').replace(/^["']|["']$/g, '').trim()];
  }
  let k = d$6.envelopeGreeting;
  function j(e, t) {
    let a = e.replace('#', ''),
      r = parseInt(a.substr(0, 2), 16),
      n = parseInt(a.substr(2, 2), 16),
      o = parseInt(a.substr(4, 2), 16);
    return `rgba(${r}, ${n}, ${o}, ${t})`;
  }
  function $(e) {
    let { img: t } = e;
    return JSX.jsx('span', {
      'aria-hidden': 'true',
      className: 'absolute inset-0 pointer-events-none',
      style: {
        animation: `envelope-float ${t.float}s ease-in-out infinite`,
        animationDelay: `${t.floatDelay ?? 0}s`,
        willChange: 'transform',
      },
      children: JSX.jsx('img', { src: t.src, alt: '', 'aria-hidden': 'true', className: `absolute pointer-events-none ${t.className}` }),
    });
  }
  function N(e) {
    let {
        guestName: t,
        groomName: a,
        brideName: n$2,
        weddingDate: g,
        templateId: b,
        particleSeed: N,
        onOpen: S,
        audioRef: B,
        envelopeTheme: T,
        envelopeDecorations: R,
        envelopeFonts: M,
        data: I,
        customGreeting: F,
        customInviteMessage: A,
        openFallbackHref: V,
      } = e,
      P$1 = c$2('envelope'),
      [q, E] = React.useState('idle'),
      [z, W] = React.useState([]),
      L = React.useRef(!1),
      O = React.useRef(null),
      D = React.useRef(S);
    React.useEffect(() => {
      D.current = S;
    }, [S]);
    let U = T || n$1,
      G = _$2(I?.activeLocales),
      H = React.useRef(null),
      J = React.useRef(null),
      K = M?.couple ?? r$1.couple,
      Q = React.useMemo(() => ({ fontFamily: K }), [K]),
      X = s$6(a, 30, 36, H, Q),
      Y = s$6(n$2, 30, 36, J, Q),
      Z = U.coupleNamesAutoFit ? Math.min(X, Y) : void 0,
      ee = P(a),
      et = P(n$2),
      ea = React.useMemo(() => S$3(F, I?.envelopeGreeting), [F, I?.envelopeGreeting]);
    React.useMemo(() => S$3(A, I?.envelopeInviteMessage), [A, I?.envelopeInviteMessage]);
    let en = (function (e) {
        switch (e) {
          case 'hearts':
            return 'heart';
        }
      })(U.particleType),
      eo = React.useMemo(() => {
        let e,
          t =
            ((e = (function (e) {
              let t = 0x811c9dc5;
              for (let a = 0; a < e.length; a++) (t ^= e.charCodeAt(a)), (t = Math.imul(t, 0x1000193));
              return t >>> 0;
            })(N)),
            () => {
              let t = (e = (e + 0x6d2b79f5) >>> 0);
              return (
                (t = Math.imul(t ^ (t >>> 15), 1 | t)), (((t ^= t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ (t >>> 14)) >>> 0) / 0x100000000
              );
            });
        return (function (e, t, a) {
          let r = [];
          for (let n = 0; n < 12; n++) {
            let o = 18 + 8 * a();
            r.push({
              id: n,
              x: 5 + 90 * a(),
              color: e[Math.floor(a() * e.length)],
              size: 10 + 14 * a(),
              type: t,
              confettiVariant: void 0,
              duration: o,
              delay: -a() * o,
              sway: (a() - 0.5) * 60,
            });
          }
          return r;
        })(U.particleColors, en, t);
      }, [N, b, a, n$2, U.particleColors, en]),
      el = React.useCallback(() => {
        let e = [];
        for (let t = 0; t < 32; t++) {
          let a = (2 * Math.PI * t) / 32 + (Math.random() - 0.5) * 0.4,
            r = 25 + 60 * Math.random();
          e.push({
            id: t,
            x: 50 + Math.cos(a) * r,
            y: 50 + Math.sin(a) * r,
            color: U.particleColors[Math.floor(Math.random() * U.particleColors.length)],
            size: 10 + 16 * Math.random(),
            type: en,
            confettiVariant: void 0,
            rotStart: (Math.random() - 0.5) * 30,
            rotEnd: (Math.random() - 0.5) * 360,
            delay: 0.15 * Math.random(),
          });
        }
        return e;
      }, [U.particleColors, en]),
      es = React.useCallback(() => {
        try {
          let e = new (window.AudioContext || window.webkitAudioContext)(),
            t = e.currentTime;
          [523.25, 659.25, 783.99, 1046.5].forEach((a, r) => {
            let n = e.createOscillator(),
              o = e.createGain();
            n.connect(o), o.connect(e.destination), (n.type = 'sine');
            let l = t + 0.1 * r;
            n.frequency.setValueAtTime(a, l),
              o.gain.setValueAtTime(0, t),
              o.gain.linearRampToValueAtTime(0.035 - 0.005 * r, l + 0.01),
              o.gain.exponentialRampToValueAtTime(0.001, l + 1.8),
              n.start(l),
              n.stop(l + 1.8);
          }),
            [1567.98, 2093].forEach((a, r) => {
              let n = e.createOscillator(),
                o = e.createGain();
              n.connect(o), o.connect(e.destination), (n.type = 'sine');
              let l = t + 0.35 + 0.1 * r;
              n.frequency.setValueAtTime(a, l),
                o.gain.setValueAtTime(0, t),
                o.gain.linearRampToValueAtTime(0.015, l + 0.02),
                o.gain.exponentialRampToValueAtTime(0.001, l + 1.2),
                n.start(l),
                n.stop(l + 1.2);
            });
          let a = e.createOscillator(),
            r = e.createGain(),
            n = e.createBiquadFilter();
          a.connect(n),
            n.connect(r),
            r.connect(e.destination),
            (a.type = 'sine'),
            a.frequency.setValueAtTime(261.63, t),
            (n.type = 'lowpass'),
            (n.frequency.value = 400),
            r.gain.setValueAtTime(0, t),
            r.gain.linearRampToValueAtTime(0.025, t + 0.4),
            r.gain.setValueAtTime(0.02, t + 1),
            r.gain.exponentialRampToValueAtTime(0.001, t + 2.5),
            a.start(t),
            a.stop(t + 2.5),
            setTimeout(() => {
              [783.99, 987.77, 1174.66, 1567.98].forEach((t, a) => {
                let r = e.createOscillator(),
                  n = e.createGain();
                r.connect(n), n.connect(e.destination), (r.type = 'sine');
                let o = e.currentTime + 0.06 * a;
                r.frequency.setValueAtTime(t, o),
                  n.gain.setValueAtTime(0, e.currentTime),
                  n.gain.linearRampToValueAtTime(0.025, o + 0.01),
                  n.gain.exponentialRampToValueAtTime(0.001, o + 0.6),
                  r.start(o),
                  r.stop(o + 0.6);
              });
            }, 1200);
        } catch {}
      }, []),
      ei = React.useCallback(
        (e) => {
          if (!L.current) {
            (L.current = !0), E('done');
            try {
              D.current?.();
            } catch (e) {}
          }
        },
        [b]
      );
    if (
      (React.useEffect(() => {
        if ('opening' !== q && 'away' !== q) return;
        let e = setTimeout(() => ei('watchdog'), 2600),
          t = () => {
            'visible' === document.visibilityState &&
              ((O.current = Date.now()), clearTimeout(e), (e = setTimeout(() => ei('watchdog'), 2600)));
          };
        return (
          document.addEventListener('visibilitychange', t),
          () => {
            clearTimeout(e), document.removeEventListener('visibilitychange', t);
          }
        );
      }, [q, ei]),
      React.useEffect(() => {
        if (z.length > 0) {
          let e = setTimeout(() => W([]), 1500);
          return () => clearTimeout(e);
        }
      }, [z]),
      'done' === q)
    )
      return null;
    let ec = 'opening' === q || 'away' === q,
      ed = { ...r$1, ...M };
    for (let e of Array.from(new Set([ed?.couple, ed?.ampersand, ed?.accent].map(v).filter((e) => !!e))))
      ReactDOM.preload(e, { as: 'font', type: y[e.split('.').pop()?.toLowerCase() ?? ''], crossOrigin: 'anonymous' });
    let eu = (e, t) =>
      JSX.jsx('svg', {
        viewBox: '0 0 24 24',
        fill: 'currentColor',
        width: '1em',
        height: '1em',
        children: JSX.jsx('path', {
          d: 'M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z',
        }),
      });
    return JSX.jsxs(JSX.Fragment, {
      children: [
        null,
        JSX.jsxs('div', {
          style: { background: U.background },
          'data-part': 'envelope',
          className: `cover-part fixed inset-0 z-50 flex justify-center ${
            'idle' === q ? 'overflow-y-auto overflow-x-hidden' : 'overflow-hidden'
          }`,
          children: [
            !1,
            eo.length > 0 &&
              JSX.jsx('div', {
                style: { zIndex: 1 },
                className: 'cover-part absolute inset-0 pointer-events-none overflow-hidden',
                children: eo.map((e) =>
                  JSX.jsx(
                    'div',
                    {
                      style: {
                        left: `${e.x}%`,
                        top: '-30px',
                        bottom: 'auto',
                        color: e.color,
                        fontSize: `${e.size}px`,
                        '--sway': `${e.sway}px`,
                        animation: `${'ambient-fall'} ${e.duration}s ease-in-out ${e.delay}s infinite`,
                      },
                      className: 'cover-part absolute',
                      children: eu(),
                    },
                    e.id
                  )
                ),
              }),
            z.length > 0 &&
              JSX.jsx('div', {
                style: { zIndex: 100 },
                className: 'cover-part absolute inset-0 pointer-events-none',
                children: z.map((e) =>
                  JSX.jsx(
                    'div',
                    {
                      style: {
                        color: e.color,
                        fontSize: `${e.size}px`,
                        textShadow: `0 0 10px ${e.color}`,
                        '--dx': `${(e.x - 50) * 5}px`,
                        '--dy': `${(e.y - 50) * 5}px`,
                        '--rot-start': `${e.rotStart}deg`,
                        '--rot-end': `${e.rotEnd}deg`,
                        animation: `particle-burst 1.4s cubic-bezier(0.25, 0.46, 0.45, 0.94) ${e.delay}s forwards`,
                      },
                      className: 'cover-part absolute left-1/2 top-1/2',
                      children: eu(),
                    },
                    e.id
                  )
                ),
              }),
            JSX.jsx('div', {
              style: { zIndex: 10, animation: 'away' === q ? 'envelope-away 0.8s ease-in forwards' : void 0 },
              className: 'cover-part relative my-auto',
              children: JSX.jsxs('div', {
                className: 'cover-part relative w-[310px] sm:w-[340px] md:w-[520px] lg:w-[600px]',
                children: [
                  JSX.jsx('div', {
                    style: {
                      top: '50px',
                      width: R?.sealImage ? '64px' : '56px',
                      height: R?.sealImage ? '64px' : '56px',
                      transform: 'translate(-50%, -50%)',
                      background: `radial-gradient(circle at 30% 30%, ${U.buttonBg}, ${(function (e, t) {
                        let a = e.replace('#', ''),
                          r = Math.max(0, parseInt(a.substr(0, 2), 16) - 30),
                          n = Math.max(0, parseInt(a.substr(2, 2), 16) - 30),
                          o = Math.max(0, parseInt(a.substr(4, 2), 16) - t);
                        return `rgb(${r}, ${n}, ${o})`;
                      })(U.buttonBg, 30)})`,
                      '--shadow-color': j(U.buttonBg, 0.5),
                      boxShadow: `0 4px 20px ${j(U.buttonBg, 0.5)}, inset 0 2px 4px rgba(255,255,255,0.3)`,
                      zIndex: 30,
                      animation:
                        'idle' === q
                          ? 'seal-pulse 2s ease-in-out infinite'
                          : ec
                          ? 'seal-break 0.5s cubic-bezier(0.4, 0, 0.2, 1) forwards'
                          : void 0,
                    },
                    className: 'cover-part absolute left-1/2 rounded-full flex items-center justify-center',
                    children: JSX.jsx('svg', {
                      style: { fill: U.buttonText },
                      viewBox: '0 0 24 24',
                      className: 'cover-part w-7 h-7',
                      children: JSX.jsx('path', {
                        d: 'M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z',
                        className: 'cover-part',
                      }),
                    }),
                  }),
                  ec &&
                    JSX.jsx('div', {
                      style: {
                        top: '50px',
                        width: '56px',
                        height: '56px',
                        transform: 'translate(-50%, -50%)',
                        border: `3px solid ${U.buttonBg}`,
                        zIndex: 29,
                        animation: 'seal-ring 0.6s ease-out forwards',
                      },
                      className: 'cover-part absolute left-1/2 rounded-full pointer-events-none',
                    }),
                  JSX.jsxs('div', {
                    style: {
                      boxShadow: `0 25px 60px -12px rgba(0, 0, 0, 0.45), 0 8px 24px rgba(0, 0, 0, 0.2), 0 0 40px ${j(U.accent, 0.15)}`,
                    },
                    className: 'cover-part relative rounded-lg',
                    children: [
                      JSX.jsxs('div', {
                        style: {
                          background: U.cardBg,
                          backgroundBlendMode: U.cardBgBlendMode,
                          backdropFilter: U.cardBackdropFilter,
                          WebkitBackdropFilter: U.cardBackdropFilter,
                          border: `1px solid ${j(U.accent, 0.15)}`,
                          clipPath: 'inset(0 round 8px)',
                        },
                        className: 'cover-part absolute inset-0 rounded-lg overflow-hidden',
                        children: [
                          R?.cardImages
                            .filter((e) => !e.above)
                            .map((e, t) =>
                              JSX.jsx(
                                'img',
                                {
                                  src: e.src,
                                  alt: '',
                                  'aria-hidden': 'true',
                                  className: `cover-part absolute pointer-events-none ${e.className}`,
                                },
                                t
                              )
                            ),
                          ec &&
                            JSX.jsx('div', {
                              style: { background: `radial-gradient(ellipse at center top, ${j(U.accent, 0.2)} 0%, transparent 70%)` },
                              className: 'cover-part absolute inset-0 pointer-events-none transition-opacity duration-300',
                            }),
                        ],
                      }),
                      R?.cardImages
                        .filter((e) => e.above)
                        .map((e, t) =>
                          e.sway
                            ? JSX.jsx(
                                Z$1,
                                { src: e.src, className: e.className, innerClassName: e.innerClassName, sway: e.sway },
                                `above-${t}`
                              )
                            : e.float
                            ? JSX.jsx($, { img: e }, `above-${t}`)
                            : JSX.jsx(
                                'img',
                                {
                                  src: e.src,
                                  alt: '',
                                  'aria-hidden': 'true',
                                  className: `cover-part absolute pointer-events-none ${e.className}`,
                                },
                                `above-${t}`
                              )
                        ),
                      JSX.jsxs('div', {
                        className: 'cover-part relative z-10 text-center px-6 pt-28 pb-14 md:pt-24 md:pb-8',
                        children: [
                          JSX.jsx('h1', {
                            style: {
                              color: U.coupleNamesFill ? void 0 : U.textPrimary,
                              fontFamily: U.coupleNamesFill ? void 0 : ed.couple,
                            },
                            className: `cover-part mb-2 flex flex-col items-center leading-tight ${'text-3xl sm:text-4xl'}`,
                            children: JSX.jsxs(JSX.Fragment, {
                              children: [
                                ee &&
                                  JSX.jsx('span', {
                                    ref: H,
                                    style: { fontFamily: ed.couple, ...(Z ? { fontSize: `${Z}px` } : {}) },
                                    className: 'cover-part block w-full text-center',
                                    children: a,
                                  }),
                                ee &&
                                  et &&
                                  JSX.jsx('span', {
                                    style: { fontFamily: ed.ampersand ?? ed.couple },
                                    className: 'cover-part block w-full text-center text-lg leading-none sm:text-xl',
                                    children: '&',
                                  }),
                                et &&
                                  JSX.jsx('span', {
                                    ref: J,
                                    style: { fontFamily: ed.couple, ...(Z ? { fontSize: `${Z}px` } : {}) },
                                    className: 'cover-part block w-full text-center',
                                    children: n$2,
                                  }),
                              ],
                            }),
                          }),
                          JSX.jsx('div', {
                            className: 'cover-part flex items-center justify-center gap-3 mb-2',
                            children: (() => {
                              let e = U.dividerColor ?? U.accent;
                              return JSX.jsxs(JSX.Fragment, {
                                children: [
                                  JSX.jsx('div', {
                                    style: { background: `linear-gradient(to right, transparent, ${e})` },
                                    className: 'cover-part w-10 h-px',
                                  }),
                                  JSX.jsx('span', { style: { color: e, opacity: 0.7 }, className: 'cover-part text-sm', children: '❦' }),
                                  JSX.jsx('div', {
                                    style: { background: `linear-gradient(to left, transparent, ${e})` },
                                    className: 'cover-part w-10 h-px',
                                  }),
                                ],
                              });
                            })(),
                          }),
                          JSX.jsx('div', {
                            style: { color: U.textSecondary, fontFamily: ed.accent },
                            className: 'cover-part text-[18px] mb-5 flex flex-col items-center',
                            children: JSX.jsx(d$5, { locales: G, getText: (e) => n(g, e) ?? '' }),
                          }),
                          JSX.jsxs('div', {
                            className: `cover-part mb-6 ${U.contentMaxWidthClassName ?? ''}`,
                            children: [
                              '' !== ea &&
                                JSX.jsx('p', {
                                  style: { color: U.textSecondary, fontFamily: ed.accent },
                                  className: 'cover-part text-[18px] font-light mb-2',
                                  children: JSX.jsx(d$5, { field: ea || k, locales: G, display: 'inline' }),
                                }),
                              !1,
                            ],
                          }),
                          JSX.jsxs('a', {
                            href: V,
                            onClick: (e) => {
                              if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && 0 === e.button) {
                                if ('idle' !== q) {
                                  let t = O.current;
                                  (null !== t && Date.now() - t > 2600) || e.preventDefault();
                                  return;
                                }
                                e.preventDefault(), (O.current = Date.now());
                                es(),
                                  E('opening'),
                                  setTimeout(() => {
                                    try {
                                      W(el());
                                    } catch (e) {}
                                    E('away');
                                  }, 500),
                                  setTimeout(() => ei('animation'), 1300);
                              }
                            },
                            onKeyDown: (e) => {
                              (' ' === e.key || 'Spacebar' === e.key) && (e.preventDefault(), e.currentTarget.click());
                            },
                            rel: 'nofollow',
                            'aria-busy': 'idle' !== q,
                            style: {
                              backgroundColor: U.buttonBg,
                              color: U.buttonText,
                              boxShadow: `0 4px 14px ${j(U.buttonBg, 0.35)}`,
                              fontFamily: ed.accent,
                              WebkitTouchCallout: 'none',
                              WebkitUserSelect: 'none',
                              userSelect: 'none',
                            },
                            className:
                              'cover-part relative px-8 py-2.5 text-lg font-semibold sm:font-medium rounded-full shadow-lg no-underline cursor-pointer flex w-fit items-center justify-center mx-auto overflow-hidden',
                            children: [
                              JSX.jsx(d$5, { field: I?.envelopeOpenButton, locales: G, fallback: P$1('openButton'), display: 'inline' }),
                              JSX.jsx('div', {
                                style: {
                                  background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.4), transparent)',
                                  animation: 'shine 3s ease-in-out infinite',
                                },
                                className: 'cover-part absolute top-0 h-full w-8 pointer-events-none',
                              }),
                            ],
                          }),
                        ],
                      }),
                    ],
                  }),
                  ec &&
                    R?.cardImages
                      .map((e, t) => ({ img: e, idx: t }))
                      .filter((e) => {
                        let { img: t } = e;
                        return t.flyOnOpen;
                      })
                      .map((e) => {
                        let { img: t, idx: a } = e,
                          n = t.className.includes('-scale-x-100'),
                          o = (n ? t.className.replace('-scale-x-100', '') : t.className)
                            .replace(/\bobject-contain\b/g, '')
                            .replace(/\s+/g, ' ')
                            .trim();
                        return JSX.jsx(
                          'div',
                          {
                            className: `cover-part absolute pointer-events-none ${o}`,
                            children: JSX.jsx('img', {
                              src: t.src,
                              alt: '',
                              'aria-hidden': 'true',
                              style: { '--fly-scale-x': n ? -1 : 1, animation: 'dragon-fly-forward 1.2s ease-in forwards' },
                              className: 'cover-part pointer-events-none block h-auto max-h-full w-full object-contain',
                            }),
                          },
                          `fly-${a}`
                        );
                      }),
                ],
              }),
            }),
          ],
        }),
      ],
    });
  }

  const SPEED = 50,
    START_DELAY = 2000,
    EDITABLE = 'input, textarea, select, [contenteditable="true"]';
  const INTERACTIVE =
    'img, button, a, input, textarea, select, video, audio, dialog, [role="menu"], [role="menuitem"], [role="listbox"], [role="option"], [role="dialog"], [role="alertdialog"], .modal, .dropdown-menu, [data-dropdown], [data-modal]';
  const top = () => window.scrollY || document.documentElement.scrollTop || document.body.scrollTop || 0;
  // Scrolls slowly through the opened invitation. Touching, wheeling or typing pauses it; tapping an empty spot pauses or resumes.
  function useAutoScroll(opened) {
    const state = React.useRef(null);
    if (!state.current) state.current = { paused: false, stopped: false, held: false, editing: false, editedAt: 0, last: undefined, y: 0 };
    const s = state.current;
    const hold = () => {
      if (!s.held && !s.stopped) s.held = true;
      s.paused = true;
    };
    const release = () => {
      if (s.held && !s.stopped) {
        s.y = top();
        s.last = undefined;
        s.held = false;
      }
      s.paused = false;
    };
    const edit = () => {
      hold();
      s.editing = true;
    };
    React.useLayoutEffect(() => {
      if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
      window.scrollTo(0, 0);
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
    }, []);
    React.useEffect(() => {
      if (!opened || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      let frame,
        height = 0,
        grownAt = 0,
        startedAt = 0;
      s.stopped = false;
      const stop = () => {
        s.stopped = true;
        cancelAnimationFrame(frame);
      };
      const step = (now) => {
        if (s.stopped) return;
        if (s.held) {
          s.last = undefined;
          frame = requestAnimationFrame(step);
          return;
        }
        if (s.last === undefined) {
          s.last = now;
          s.y = top();
        }
        const elapsed = Math.min(now - s.last, 100);
        s.last = now;
        const total = document.documentElement.scrollHeight,
          end = Math.max(0, total - innerHeight);
        if (Math.abs(total - height) > 1) {
          height = total;
          grownAt = now;
        }
        if (end <= 10) {
          if (now - startedAt > 30000) return stop();
          frame = requestAnimationFrame(step);
          return;
        }
        s.y = Math.min(s.y + (elapsed / 1000) * SPEED, end);
        window.scrollTo(0, s.y);
        if (Math.abs(window.scrollY - s.y) > 2) {
          document.documentElement.scrollTop = s.y;
          document.body.scrollTop = s.y;
        }
        if (s.y >= end - 0.5 && now - grownAt > 1200) return stop();
        frame = requestAnimationFrame(step);
      };
      const timer = setTimeout(() => {
        s.last = undefined;
        grownAt = startedAt = performance.now();
        frame = requestAnimationFrame(step);
      }, START_DELAY);
      return () => {
        clearTimeout(timer);
        stop();
      };
    }, [opened]);
    React.useEffect(() => {
      if (!opened) return;
      let wheeled = 0;
      const passive = { passive: true };
      const wheel = (e) => {
        if (s.paused || s.editing) return;
        wheeled += Math.abs(e.deltaY);
        if (wheeled >= 50) {
          wheeled = 0;
          hold();
        }
      };
      const touch = () => {
        if (!s.paused && !s.editing) hold();
      };
      const focus = (e) => {
        if (!s.editing && e.target.matches?.(EDITABLE)) edit();
      };
      const blur = () => {
        if (s.editing)
          setTimeout(() => {
            if (!document.activeElement?.matches(EDITABLE)) {
              s.editedAt = Date.now();
              s.editing = false;
            }
          }, 0);
      };
      addEventListener('wheel', wheel, passive);
      addEventListener('touchstart', touch, passive);
      addEventListener('focusin', focus, passive);
      addEventListener('mousedown', focus, passive);
      addEventListener('focusout', blur, passive);
      return () => {
        removeEventListener('wheel', wheel);
        removeEventListener('touchstart', touch);
        removeEventListener('focusin', focus);
        removeEventListener('mousedown', focus);
        removeEventListener('focusout', blur);
      };
    }, [opened]);
    return (e) => {
      if (e.target.closest(EDITABLE)) {
        if (!s.editing) edit();
        return;
      }
      if (e.target.closest(INTERACTIVE)) {
        if (!s.paused && !s.editing) hold();
        return;
      }
      if (s.editing || Date.now() - s.editedAt < 400) return;
      if (s.paused) release();
      else hold();
    };
  }

  const { createRoot, hydrateRoot } = ReactDOMClient;

  const TEMPLATE = 'minimalism_darkred';
  function Invitation({ data, opened: startOpened }) {
    const [opened, setOpened] = React.useState(startOpened),
      [prepared, setPrepared] = React.useState(false);
    const onClick = useAutoScroll(opened);
    // Draw the invitation behind the cover shortly after it appears, so opening it is instant.
    React.useEffect(() => {
      if (opened) return;
      const timer = setTimeout(() => setPrepared(true), 500);
      return () => clearTimeout(timer);
    }, [opened]);
    const full = React.useMemo(() => ({ ...$e17($e0(TEMPLATE), data), comments: [] }), [data]);
    const page = () =>
      jsx('div', {
        className: 'min-h-screen w-full bg-white',
        children: jsx('main', { className: 'min-h-screen w-full', children: jsx(j$1, { data: full }) }),
      });
    if (opened)
      return jsx('div', { onClick, className: 'cursor-pointer', 'data-invitation': 'open', dir: 'ltr', lang: 'vi', children: page() });
    return jsx(React.Fragment, {
      children: [
        prepared && jsx('div', { style: { display: 'none' }, 'aria-hidden': 'true', dir: 'ltr', lang: 'vi', children: page() }, 'page'),
        jsx(
          'div',
          {
            dir: 'ltr',
            lang: 'vi',
            style: { display: 'contents' },
            children: jsx(N, {
              groomName: data.groomShortName,
              brideName: data.brideShortName,
              weddingDate: $e33(data).date,
              templateId: TEMPLATE,
              particleSeed: 'hong-son-lan-anh',
              onOpen: () => setOpened(true),
              envelopeTheme: S.theme,
              envelopeDecorations: S.decorations,
              envelopeFonts: S.fonts,
              openFallbackHref: '?open=1',
              data: full,
            }),
          },
          'cover'
        ),
      ],
    });
  }
  const root = document.getElementById('invitation'),
    opened = new URLSearchParams(location.search).get('open') === '1';
  const page = jsx(Invitation, { data: window.InvitationData, opened });
  // index.html already shows the cover; take it over at once so the scripts after this one find it in place.
  ReactDOM.flushSync(() => {
    if (!opened && root.firstElementChild) hydrateRoot(root, page);
    else createRoot(root).render(page);
  });
})(WeddingReact.React, WeddingReact.Client, WeddingReact.ReactDOM, WeddingReact.JSX);
