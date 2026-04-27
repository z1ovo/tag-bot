const {
  Client,
  GatewayIntentBits,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  Events,
  SlashCommandBuilder,
  REST,
  Routes
} = require('discord.js');

const TOKEN = process.env.TOKEN;
const CLIENT_ID = '1498109065446822039';
const GUILD_ID = '1276445270074458163';

const client = new Client({
  intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMembers]
});

// ===== 角色映射 =====
const ROLES = {
  girls: '‧₊ 𐙚ﾟɢɪʀʟꜱ ₊˚⊹',
  valorant: 'ᴠᴀʟᴏʀᴀɴᴛ',
  naraka: 'ɴᴀʀᴀᴋᴀ',
  delta: 'ꭰꭼꮮꭲꭺ',
  steam: 'sᴛᴇᴀᴍ'
};

// ===== 注册命令 =====
const commands = [
  new SlashCommandBuilder()
    .setName('panel')
    .setDescription('发送身份领取面板')
].map(cmd => cmd.toJSON());

const rest = new REST({ version: '10' }).setToken(TOKEN);

(async () => {
  await rest.put(
    Routes.applicationGuildCommands(CLIENT_ID, GUILD_ID),
    { body: commands }
  );
  console.log('命令注册成功');
})();

// ===== Bot上线 =====
client.once('ready', () => {
  console.log(`登录成功: ${client.user.tag}`);
});

// ===== 交互逻辑 =====
client.on(Events.InteractionCreate, async interaction => {

  // 👉 发按钮面板
  if (interaction.isChatInputCommand()) {
    if (interaction.commandName === 'panel') {

      const row1 = new ActionRowBuilder().addComponents(
        new ButtonBuilder().setCustomId('girls').setLabel('‧₊ 𐙚ﾟɢɪʀʟꜱ ₊˚⊹').setStyle(ButtonStyle.Secondary),
        new ButtonBuilder().setCustomId('valorant').setLabel('ᴠᴀʟᴏʀᴀɴᴛ').setStyle(ButtonStyle.Secondary),
        new ButtonBuilder().setCustomId('naraka').setLabel('ɴᴀʀᴀᴋᴀ').setStyle(ButtonStyle.Secondary)
      );

      const row2 = new ActionRowBuilder().addComponents(
        new ButtonBuilder().setCustomId('delta').setLabel('ꭰꭼꮮꭲꭺ').setStyle(ButtonStyle.Secondary),
        new ButtonBuilder().setCustomId('steam').setLabel('sᴛᴇᴀᴍ').setStyle(ButtonStyle.Secondary)
      );

      await interaction.reply({
        content: 'Choose Your Role 点击下方按钮领取/取消你的tag 💖 ',
        components: [row1, row2]
      });
    }
  }

  // 👉 点按钮逻辑
  if (interaction.isButton()) {
    const key = interaction.customId;
    const roleName = ROLES[key];

    const role = interaction.guild.roles.cache.find(r => r.name === roleName);

    if (!role) {
      return interaction.reply({ content: `❌ 没找到角色：${roleName}`, ephemeral: true });
    }

    const member = interaction.member;

    try {
      if (member.roles.cache.has(role.id)) {
        await member.roles.remove(role);
        return interaction.reply({ content: `❌ 已取消 ${roleName}`, ephemeral: true });
      } else {
        await member.roles.add(role);
        return interaction.reply({ content: `✅ 已领取 ${roleName}`, ephemeral: true });
      }
    } catch (err) {
      console.error(err);
      return interaction.reply({ content: '❌ 权限错误（检查角色位置）', ephemeral: true });
    }
  }
});

client.login(TOKEN);