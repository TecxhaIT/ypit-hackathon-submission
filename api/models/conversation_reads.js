'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class conversation_reads extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      this.belongsTo(models.users,{foreignKey:'user_id'})
      this.belongsTo(models.conversations,{foreignKey:'conversation_id'})
    }
  }
  conversation_reads.init({
    conversation_id: DataTypes.INTEGER,
    user_id: DataTypes.INTEGER,
    last_read_at: DataTypes.DATE
  }, {
    sequelize,
    modelName: 'conversation_reads',
  });
  return conversation_reads;
};