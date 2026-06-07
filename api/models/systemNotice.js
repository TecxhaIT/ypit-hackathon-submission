'use strict';
const { Model } = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class SystemNotice extends Model {
    static associate(models) {
      // define association here if needed
    }
  }
  SystemNotice.init({
    title: DataTypes.STRING,
    message: DataTypes.TEXT,
    type: DataTypes.STRING, // info, warning, danger, success
    active: DataTypes.BOOLEAN,
    audience: DataTypes.STRING // all, master, owner, teacher, student, parent
  }, {
    sequelize,
    modelName: 'SystemNotice',
    tableName: 'SystemNotices' 
  });
  return SystemNotice;
};