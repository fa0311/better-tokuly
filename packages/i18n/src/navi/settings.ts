export default {
  nav: {
    title: "Sleykivu",
    sections: {
      general: "Frapum",
      notifications: "Ayfmawn",
      privacy: "Tìngäzìk",
      appearance: "Fìkem a tseng",
      network: "Tsenge",
      account: "Tìngäzìk",
      developer: "Ngopyu",
    },
  },
  general: {
    language: {
      title: "Lì'fya",
      hint: "Sar fìlì'fyat fra Tokulyumì. Ayfmawn a za'u ta ngeyä tsenge sar fì'ut nìteng.",
      active: "Lì'fya aketeng",
      saved: "Lì'fya zolup",
    },
  },
  notifications: {
    lead: "Ftxey pehem tsun ngati fìtsengmì pängkxo. Ayfmawn a nga ke new nìtxan ke za'u fpi ke pängkxo ngati kawkrr.",
    channels: {
      inApp: "Mì Tokulyu",
      push: "Tìfpe' ne ngeyä sngel",
      pushHint:
        "Fpe' ne ngeyä sngel krra Tokulyu lu tstu si'a fu nga ke lu fìtsengmì. Tìngäzìk lu mip fpi fra sngel.",
      email: "Lì'u'upxare",
      emailHint:
        "Fpi ayupxare a nga ke zene kin na tìlatemä tì'eyng sì ayupxare atxantsan teri ngeyä tìngäzìk.",
    },
    category: {
      social: {
        title: "'Eylan sì tìpängkxo slayu",
        description: "'Eylanä sävin, hapxì sì säzìmawnu tìpängkxo slayuä",
        types: {
          "friend.request_received": {
            label: "'Eylanä sävin amip",
            hint: "Tuteo fpe' ngati sävinur fpi 'eylan slayu",
          },
          "friend.request_accepted": {
            label: "Sävin latemä",
            hint: "Tuteo a ngal fpe' sävinur latem tsat",
          },
          "friend.bump": {
            label: "Hapxì",
            hint: "Tuteo za'u ngati mì aytsenge asyen",
          },
          "friend.passive_nudge": {
            label: "Säzìmawnu tìpängkxo slayuä",
            hint: "Tìfmetok fpi 'eylan a nga ke pängkxo nìwotx",
          },
          "map.reaction": {
            label: "Ätxäleä tì'ì'awn",
            hint: "Tuteo 'ì'awn ne ngeyä tìfkeytok ätxäleä",
          },
        },
      },
      chat: {
        title: "Pängkxo sì säplltxevi",
        description: "Mipa ayupxare, säplltxevi sävin sì ayfmawn teri ayu",
        types: {
          "chat.direct_message": {
            label: "Nìfya'o ayupxare",
            hint: "Mipa ayupxare ta 'eylan fu ta ayolo'",
          },
          "chat.mention": {
            label: "Pängkxo mì pängkxo",
            hint: "Tuteo pängkxo ngati mì ayolo'",
          },
          "call.incoming": {
            label: "Za'u säplltxevi",
            hint: "Tuteo fpìl ngati",
          },
          "chat.pov_request": {
            label: "POV sävin",
            hint: "Tuteo vin ngeyä tìnìn mì säplltxevi",
          },
        },
      },
      notes: {
        title: "Ayupxare sì ayvìren",
        description: "Aytì'eyng, ayfpe' nìmun sì aytì'ì'awn ne ngeyä ayu",
        types: {
          "note.reply": {
            label: "Tì'eyng ne upxare",
            hint: "Tuteo 'eyng ne ngeyä upxare",
          },
          "note.renote": {
            label: "Ayfpe' nìmun",
            hint: "Tuteo fpe' ngeyä upxareti nìmun",
          },
          "note.quote": {
            label: "Ayupxare apamrel si",
            hint: "Tuteo fpe' ngeyä upxareti fa fìfya'o",
          },
          "note.reaction": {
            label: "Tì'ì'awn ne upxare",
            hint: "Tuteo 'ì'awn ne ngeyä upxare",
          },
          "note.mention": {
            label: "Pängkxo mì upxare",
            hint: "Tuteo pängkxo ngati mì upxare",
          },
          "note.poll_ended": {
            label: "Wutx tolun'i",
            hint: "Wutx a nga si fu nga sivi lu hasey",
          },
          "story.reply": {
            label: "Tì'eyng ne vìren",
            hint: "Tuteo 'eyng ne ngeyä vìren",
          },
          "story.reaction": {
            label: "Tì'ì'awn ne vìren",
            hint: "Tuteo 'ì'awn ne ngeyä vìren",
          },
        },
      },
      geo: {
        title: "Ätxäle",
        description: "'Eylan za'u, hum, tìpängkxo slayu sì ayfmawn amip",
        types: {
          "geo.friend_arrived": {
            label: "'Eylan za'u",
            hint: "'Eylan za'u ne tseng a nga nìn",
          },
          "geo.friend_left": {
            label: "'Eylan hum",
            hint: "'Eylan hum ta tseng a nga nìn",
          },
          "geo.gathering": {
            label: "Tìpängkxo slayu sngä'i",
            hint: "Txan 'eylan lu mì tseng ateng",
          },
          "geo.sos": {
            label: "SOS",
            hint: "'Eylan fpe' SOS fmawnit",
          },
        },
      },
      live: {
        title: "Txanlokxe",
        description: "Aysänumvi atxanlokxe, säzìmawnu sì aystxel",
        types: {
          "live.started": {
            label: "Txanlokxe sngä'i",
            hint: "Tsengevi a nga suteyom sngä'i txanlokxet",
          },
          "live.reminder": {
            label: "Txanlokxe säzìmawnu",
            hint: "Txanlokxe a nga zìmawnu sngä'i nìwin",
          },
          "live.gift": {
            label: "Txanlokxeyä stxel",
            hint: "Tuteo fpe' stxelit mì ngeyä txanlokxe",
          },
        },
      },
      video: {
        title: "Ayrel arusikx",
        description: "Mipa ayrel ta aytsuteyom sì ayfnesänumvi 'awsiteng",
        types: {
          "video.published": {
            label: "Mipa rel arusikx",
            hint: "Tsengevi a nga suteyom wìntxu relit arusikx",
          },
          "video.comment": {
            label: "Säplltxevi ne rel arusikx",
            hint: "Tuteo plltxe teri ngeyä rel arusikx",
          },
          "video.reply": {
            label: "Tì'eyng ne ngeyä säplltxevi",
            hint: "Tuteo 'eyng ne ngeyä säplltxevi mì rel arusikx",
          },
          "video.watch_party_invite": {
            label: "Sävin nìn 'awsiteng",
            hint: "Tuteo lawn ngati fpi nìn relit arusikx 'awsiteng",
          },
        },
      },
      shorts: {
        title: "Aysäfpìlvi",
        description: "Aytì'ì'awn sì ayupxare teri ngeyä säfpìlvi",
        types: {
          "shorts.liked": {
            label: "Sunu säfpìlvit",
            hint: "Tuteo sunu ngeyä säfpìlvit",
          },
          "shorts.commented": {
            label: "Säplltxevi ne säfpìlvi",
            hint: "Tuteo plltxe teri ngeyä säfpìlvi",
          },
          "shorts.remixed": {
            label: "Säfpìlvi sleyku latem",
            hint: "Tuteo sleykivu latem ngeyä säfpìlvit",
          },
        },
      },
      spaces: {
        title: "Aytsenge",
        description: "Aytsenge a 'eylan sngä'i, säzìmawnu sì säplltxevi",
        types: {
          "space.started": {
            label: "Tsenge sngä'i",
            hint: "'Eylan sngä'i tsengit a nga tsun fìtseng nìn",
          },
          "space.reminder": {
            label: "Tsengeyä säzìmawnu",
            hint: "Tsenge a nga zìmawnu sngä'i nìwin",
          },
          "space.invite": {
            label: "Tsengeyä säplltxevi",
            hint: "Tuteo lawn ngati ne tsenge",
          },
        },
      },
      community: {
        title: "Aypongu",
        description: "Säwìntxu, ayfmawn sì ayu amip mì aypongumì a nga lu",
        types: {
          "community.announcement": {
            label: "Säwìntxu ponguyä",
            hint: "Säwìntxu ta ayeyktan ponguyä",
          },
          "community.mention": {
            label: "Pängkxo mì pongu",
            hint: "Tuteo pängkxo ngati mì pongu",
          },
          "community.event": {
            label: "Ponguyä sìlen",
            hint: "Sìlen amip fu säzìmawnu mì pongu a nga lu",
          },
        },
      },
      ask: {
        title: "Ayfìpawm & ayirayo",
        description: "Ayfìpawm amip, aytì'eyng sì ayirayo",
        types: {
          "ask.question_received": {
            label: "Fìpawm amip",
            hint: "Tuteo pawm ngati fìpawmit",
          },
          "ask.answered": {
            label: "Fìpawm 'eyngol",
            hint: "Tuteo a ngal pawmaw 'eyng fì'ut",
          },
        },
      },
      plans: {
        title: "Aysäfpìl & krr aley",
        description: "Sävin, säzìmawnu, aywutx trrä sì aytrr a zìmawnu",
        types: {
          "plan.invite": {
            label: "Säfpìlä sävin",
            hint: "Tuteo lawn ngati ne säfpìl",
          },
          "plan.reminder": {
            label: "Säfpìlä säzìmawnu",
            hint: "Säfpìl a nga lu mì sngä'i nìwin",
          },
          "plan.updated": {
            label: "Säfpìl leykatem",
            hint: "Säfpìl a nga lu mì leykatemol",
          },
        },
      },
      stamp: {
        title: "Aystikeri & ayemoji",
        description: "Nìn sì ayfmawn teri ngeyä aysìngop",
        types: {
          "stamp.approved": {
            label: "Stikeriyä tìsom latemä",
            hint: "Ngeyä stikeriyä tìsom latemol ulte lu wìntxuä",
          },
          "stamp.rejected": {
            label: "Stikeriyä tìsom ke latemä",
            hint: "Ngeyä stikeriyä tìsom kin ayti alahe",
          },
          "stamp.sold": {
            label: "Stikeri tìngunol",
            hint: "Tuteo fpe' ngeyä stikeriyä tìsomit",
          },
        },
      },
      quest: {
        title: "Aysäfpìl & aytì'i'a",
        description: "Ayioang, aytì'i'a sì aytrr atì'i'a",
        types: {
          "quest.badge_earned": {
            label: "Ioang stolawne",
            hint: "Nga ngeyn mipa ioangit fu tìtokit",
          },
          "quest.streak_warning": {
            label: "Tì'i'ayä säzìmawnu",
            hint: "Ngeyä trrä tì'i'a lu vay set skxawng ke si kem",
          },
        },
      },
      system: {
        title: "Tìngäzìk & tìeyktan",
        description: "Säfpxäkìmeyä säzìmawnu, ayilvu ayemstokx sì ayupxare letsranten",
        types: {
          "security.new_login": {
            label: "Mipa säfpxäkìm",
            hint: "Ngeyä tìngäzìk fpxäkìm ta sngel amip",
          },
          "security.password_changed": {
            label: "Ftemlì'u leykatem",
            hint: "Ngeyä tìngäzìkä ftemlì'u leykatemol",
          },
          "system.announcement": {
            label: "Säwìntxu tsengeyä",
            hint: "Ayupxare letsranten teri Tokulyu",
          },
        },
      },
    },
    push: {
      title: "Tìfpe' ne ngeyä sngel",
      notSupported: "Fìpängkxotseng ke srung si ayfmawn atìfpe' ne sngel.",
      blocked: "Ayfmawn lu tstxur mì ngeyä pängkxotsengä sleykivu. Piak si tsat fìtsengmì fte 'eyk.",
      blockedIos: "Mì iOS, sung Tokulyut ne ngeyä Kelku tsenge nì'awve, tsakrr piak si ayfmawnit mì Sleykivu > Ayfmawn.",
      enable: "Piak si tìfpe'it",
      disable: "Tstu si tìfpe'it fìtsengmì",
      enabled: "Tìfpe' lu txanlokxe fìsngelmì.",
      disabled: "Tìfpe' lu tstu si'a fìsngelmì.",
      test: "Fpe' säfmawnit a säfmi",
      testSent: "Säfmawnit a säfmi fpìme'a!",
      devices: "Aysngel azeyko",
      thisDevice: "Fìsngel",
      lastUsed: "Sarol nìham {{date}}",
      remove: "’Aku",
      removeConfirm: "Srake 'aku fìsngelit?",
      removeBody: "Fìsngel ke stawm ayfmawn atìfpe' ne sngel set.",
    },
    email: {
      title: "Lì'u'upxareyä ayfmawn",
      verified: "Ngeyä lì'u'upxare lu latemä. Ayfmawn a nga ftxoley za'u tsatsengne.",
      unverified: "Latem ngeyä lì'u'upxareti fte stawm ayfmawn ta lì'u'upxare.",
      resend: "Fpe' nìmun latemä lì'u'upxareti",
    },
    quietHours: {
      title: "Krr afyin",
      hint: "Tstu si ayfmawn fpi krr a nga new ftu. Aysosulìn a kin za'u nìwin mìw.",
      enable: "Piak si krr afyin",
      from: "Ta",
      to: "Vay",
      tz: "Aykrr tsengeyä krr ({{tz}})",
    },
    sounds: {
      title: "Aypam",
      inApp: "Pam mì ilvu",
      inAppHint: "Pìw swawtsyìp pamit krra fmawn amip za'u mì krr a nga lu fìtsengmì.",
    },
    digest: {
      title: "Trrayä säfpìl",
      hint: "Ngeyn 'awa trrayä säfpìl fpi ayu a nga sngolop.",
      daily: "Trrayä säfpìl",
      off: "Kehe",
    },
    saved: "Sleykivu zolup",
  },
  privacy: {
    lead: "Zeyko pesu tsun tse'a ngeyä ayu ulte fya'o a nga pängkxo slayu hu lahea.",
    profile: {
      title: "Txin sì ayu",
      whoCanSee: "Pesu tsun tse'a ngeyä...",
      email: "Lì'u'upxare",
      bio: "Teri oe",
      location: "Kelku tsenge",
      birthday: "Sngä'itrr",
      links: "Ayfya'o",
      friends: "'Eylanä sästarsìm",
      following: "Aysuteyomä sästarsìm",
      followers: "Aysuteyuä sästarsìm",
      levels: {
        everyone: "Frapo",
        friends: "'Eylan",
        friendsOfFriends: "'Eylan sì ayoeyä 'eylan",
        onlyMe: "Nì'aw oe",
      },
    },
    map: {
      title: "Ätxäle",
      hint: "Zeyko pesu tsun tse'a ngati mì ätxäle ulte fya'o a ngeyä tsenge lu wìntxuä.",
      locationSharing: "Kä'ängko tsengit",
      locationSharingHint: "Txo ke lu, ngeyä tsenge ke wìntxu kawtuur mì ätxäle.",
      ghostMode: "Spaw tìfkeytok",
      ghostModeHint: "Nga lu fìtsengmì mì ätxäle, slä aylahe ke tse'a ngati.",
      preciseTo: "Wìntxu tsengit atxantsan ne",
      preciseHint: "Aylahe tse'a nì'aw kelku tsengit fu kea kem.",
      levels: {
        everyone: "Frapo",
        friends: "'Eylan",
        friendsOfFriends: "'Eylan sì ayoeyä 'eylan",
        nobody: "Kawtu",
      },
    },
    discovery: {
      title: "Tìrìm sì tìyawn",
      phoneLookup: "Rìmun fko ngati fa sngelä holpxay",
      phoneLookupHint: "Sute a ngeyn ngeyä sngelä holpxayti tsun rìmun ngati.",
      emailLookup: "Rìmun fko ngati fa lì'u'upxare",
      emailLookupHint: "Sute a ngeyn ngeyä lì'u'upxaretit tsun rìmun ngati.",
      searchIndexing: "Tìng tsengit ne mìfwew",
      searchIndexingHint: "Ngeyä txin tsun tsengmì livu mì Tokulyuä fwew.",
      contactSync: "Tìsngä'i 'awsiteng ayeylanä",
      contactSyncHint: "Kop ayeylanä tìla'ati fte rìmun 'eylanit a lu fìtsengmì.",
    },
    interactions: {
      title: "Ayupxare sì tìpängkxo slayu",
      dm: "Pesu tsun fpe' ayupxare ngaru",
      dmHint: "Aysäplltxevi ta sute a ke tsun fpe' ngati kä ne sävinä kifkey.",
      mentions: "Pesu tsun pängkxo ngati",
      friendRequests: "Pesu tsun fpe' 'eylanä sävin",
      levels: {
        everyone: "Frapo",
        friends: "'Eylan",
        friendsOfFriends: "'Eylan sì ayoeyä 'eylan",
        nobody: "Kawtu",
      },
    },
    blocked: {
      title: "Aysute astxenu",
      hint: "Sute a nga stxenu ke tsun tse'a ngati, fpe' ngati ayupxareti, fu nìn ngeyä ayu.",
      empty: "Kea sute astxenu.",
      unblock: "’Aku tìstxenu",
      unblocked: "Tìstxenu 'akuol",
    },
  },
  appearance: {
    lead: "Sleyku fya'ot a Tokulyu tseng mì ngeyä nari.",
    theme: {
      title: "Fìkem a tseng",
      system: "Sänumviä fya'o",
      light: "Atan",
      dark: "Atxep",
      changed: "Fìkem a tseng leykatem",
    },
    display: {
      title: "Wìntxu",
      language: "Lì'fya",
      fontSize: "Ayrelä ngim'a",
      fontSizes: { small: "Nì'it", medium: "Mìm", large: "Nìtxan" },
      reduceMotion: "'Aku tìtì'ongokx",
      reduceMotionHint: "'Oku ayfya'o a 'ongokx sì ayti a leykatem nìwin.",
    },
  },
  network: {
    lead: "Nìn fya'ot a Tokulyu yemstokx ulte sar ngeyä kifkey.",
    status: {
      title: "Tìfkeytok",
      online: "Mì kifkey",
      offline: "Ke lu mì kifkey",
      server: "Tsenge",
      latency: "Krr nìhawn",
    },
    connection: {
      title: "Tìyemstokx",
      autoplay: "Aysäfpìlvi tì'i'avay krrä sngä'i nìfya'o",
      autoplayHint: "Sngä'i ayrelit arusikx nìfya'o mì säfpìlvi.",
      dataSaver: "Säzongmìy kifkeyä",
      dataSaverHint: "'Oku fya'o a sar kifkeyit mì ayrel arusikx sì ayrel.",
      clearCache: "Law si säpungit akifkey",
      clearCacheHint: "’Aku ayrelit azongol nìfya'o fte ngeyn tsengit. Ke ska'a ngeyä ayu.",
      clear: "Law si",
      cleared: "Säpung akifkey law si",
    },
  },
  account: {
    lead: "Eyktan ngeyä tìngäzìkit, tìngäzìkit sì ayu.",
    profile: {
      title: "Txin",
      edit: "Leykatem txinit",
      handle: "Stxo",
      email: "Lì'u'upxare",
      verifyEmail: "Latem lì'u'upxareti",
      verified: "Latemä",
      notVerified: "Ke latemä",
    },
    security: {
      title: "Tìngäzìk",
      password: "Ftemlì'u",
      changePassword: "Latem ftemlì'ut",
      currentPassword: "Ftemlì'u aketeng",
      newPassword: "Ftemlì'u amip",
      confirmPassword: "Latem ftemlì'ut nìmun",
      save: "Zong ftemlì'ut",
      saved: "Ftemlì'u leykatem",
      twoFactor: "Mesìsìkap tìlatem",
      twoFactorHint: "Sung tì'aw nì'ul fpi fpxäkìm.",
      enable: "Piak si",
      disable: "Tstu si",
      sessions: "Aysängi",
      sessionsHint: "Aysngel a fpxäkìm ne ngeyä tìngäzìk fìtsengmì.",
      revokeAll: "’Aku frapo",
      revoked: "Aysängi 'akuol",
      thisDevice: "Fìsngel",
      lastActive: "Txanlokxe nìham {{date}}",
    },
    danger: {
      title: "Txele atxantsan",
      export: "Fpe' ngeyä ayupxareti",
      exportHint: "Ngeyn kopit ngeyä ayu a Tokulyu zong.",
      exportAction: "Vin säfpìlit",
      exportRequested: "Säfpìl vinol. Nga stawm lì'u'upxareti krra lu alaksi.",
      delete: "Ska'a tìngäzìkit",
      deleteHint: "Ska'a ngeyä tìngäzìkit sì ayu ngaru nìwotx. Ke tsun fì'u livatem.",
      deleteAction: "Ska'a tìngäzìkit",
      deleteConfirm: "Srake ska'a ngeyä tìngäzìkit nìngay?",
      deleteBody:
        "Fì'u ska'a ngeyä txinit, ayupxaretit, sì ayu alahe nìwotx. Pamrel si ngeyä ftemlì'ut fte latem.",
      deletePassword: "Ngeyä ftemlì'u",
      deleted: "Tìngäzìk skola'a",
    },
  },
  developer: {
    lead: "Aysìkangkemvi fpi ayngopyu sì ayfmi asìltsan.",
    api: {
      title: "API sì aywebhook",
      docs: "Piak si API sästarsìmit",
      keys: "API aytokx",
      keysHint: "Ngop aytokxit fte pamrel si Tokulyu API ta ngeyä ayilvu.",
      create: "Ngop tokxit",
      empty: "Kea API aytokx mi set.",
    },
    experiments: {
      title: "Ayfmi",
      hint: "Ayfya'o a mipa sì ke lu tswìya'. Tsun leykatem fu skxawng frakrr.",
      empty: "Kea ayfmi lu fìtsengmì set.",
    },
  },
} as const;
