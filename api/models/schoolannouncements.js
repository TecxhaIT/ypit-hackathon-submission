'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class schoolAnnouncements extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      this.belongsTo(models.users,{foreignKey:'author'})
      this.hasMany(models.AnnouncementComments,{foreignKey:'announcement_id'})
    }
  }
  schoolAnnouncements.init({
    title: DataTypes.STRING,
    content: DataTypes.TEXT,
    school_id:DataTypes.INTEGER,
    owner_id:DataTypes.INTEGER,
    author_type: DataTypes.STRING,
    author: DataTypes.INTEGER,
    datePosted: DataTypes.DATE,
    category: DataTypes.STRING,
    visible: DataTypes.BOOLEAN,
    attachments: DataTypes.JSON,
    target: DataTypes.STRING,
    expiration: DataTypes.DATE,
    priority: DataTypes.STRING,
    tags: DataTypes.STRING,
    relatedLinks: DataTypes.STRING,
    branch_id:DataTypes.INTEGER
  }, {
    sequelize,
    modelName: 'schoolAnnouncements',
    tableName: "schoolAnnouncements"

  });
  return schoolAnnouncements;
};