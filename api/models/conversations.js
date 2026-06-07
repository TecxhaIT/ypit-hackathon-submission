'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class conversations extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      this.belongsTo(models.schools,{foreignKey:'school_id'})
      this.hasMany(models.conversation_participants,{foreignKey:'conversation_id',as:'participants'})
      this.belongsToMany(models.users,{
        through:models.conversation_participants,
        foreignKey:'conversation_id',
        otherKey:'user_id'
      })
      this.belongsTo(models.users,{foreignKey:'created_by',as:'createdBy'})
      this.hasMany(models.messages,{foreignKey:'conversation_id',as:'lastMessage'})
      this.hasMany(models.conversation_reads,{foreignKey:'conversation_id'})
    }
  }
  conversations.init({
    type: DataTypes.STRING,
    title: DataTypes.STRING,
    description:DataTypes.STRING,
    school_id: DataTypes.INTEGER,
    branch_id:DataTypes.INTEGER,
    owner_id:DataTypes.INTEGER,
    is_pinned:DataTypes.BOOLEAN,
    created_by:DataTypes.INTEGER,
    target_roles:DataTypes.JSON,
    participant_hash:DataTypes.STRING,
    avatar:DataTypes.STRING,
  }, {
    sequelize,
    modelName: 'conversations',
  });
  return conversations;
};