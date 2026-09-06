module.exports = {
  name: 'clientReady',
  once: true,
  execute(client) {
    console.log(`✅ Bot conectado como ${client.user.tag}`);
    client.user.setActivity('mi servidor 🎧', { type: 2 }); // 2 = Listening
  },
};
