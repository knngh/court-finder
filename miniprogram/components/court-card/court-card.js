// components/court-card/court-card.js
const courts = require('../../utils/courts.js')

Component({
  properties: {
    court: {
      type: Object,
      value: {},
      observer(newVal) {
        if (newVal && newVal.type) {
          const info = courts.getSportIcon(newVal.type);
          this.setData({ iconClass: info.cls, iconLetter: info.letter });
        }
      }
    }
  },

  data: {
    iconClass: 'other',
    iconLetter: '球'
  },

  methods: {
    onTap() {
      this.triggerEvent('detail', { id: this.data.court.id });
    },
    onNavTap() {
      this.triggerEvent('navigate', { court: this.data.court });
    }
  }
});
