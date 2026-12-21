(function(){'use strict';
const common=typeof module!=='undefined'&&module.exports?require('./invitation-guests.js'):window.WeddingGuests;
function invitationMessage(base,guest){return `Trân trọng kính mời: ${common.guestName(guest.name)}

Tới dự tiệc mừng lễ thành hôn của Hồng Sơn & Lan Anh.
Thời gian: 22–23/01/2027.

Thiệp mời và thông tin chi tiết:
${common.guestURL(base,guest.id)}

Sự hiện diện của quý khách là niềm vinh hạnh của gia đình chúng tôi.`;}
function groupMessages(base,guests){return guests.map(g=>invitationMessage(base,g)).join('\n\n────────────────────\n\n');}
if(typeof module!=='undefined'&&module.exports){module.exports={invitationMessage,groupMessages};return;}
window.WeddingMessages={invitationMessage,groupMessages};
})();
