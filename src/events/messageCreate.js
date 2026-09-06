const { checkAutomod } = require('../modules/automod');
const { addXp } = require('../modules/leveling');

module.exports = {
  name: 'messageCreate',
  async execute(message) {
    if (message.author.bot || !message.guild) return;

    const wasDeleted = await checkAutomod(message).catch((e) => {
      console.error(e);
      return false;
    });
    if (wasDeleted) return;

    await addXp(message).catch((e) => console.error(e));
  },
};
