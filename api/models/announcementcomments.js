'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class AnnouncementComments extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      this.belongsTo(models.users,{foreignKey:'user_id'})
      this.hasMany(models.AnnouncementComments,{foreignKey:'parent_id',onDelete:'CASCADE'})
    }
  }
  AnnouncementComments.init({
    announcement_id: DataTypes.INTEGER,
    parent_id: DataTypes.INTEGER,
    user_id: DataTypes.INTEGER,
    content: DataTypes.TEXT
  }, {
    sequelize,
    modelName: 'AnnouncementComments',
    tableName: 'AnnouncementComments'
  });
  return AnnouncementComments;
};