'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class global_resources extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      this.belongsTo(models.global_subjects,{foreignKey:"subject_id"})
      this.belongsTo(models.global_classes,{foreignKey:"class_id"})
      this.belongsTo(models.users,{foreignKey:"added_by"})
    }
  }
  global_resources.init({
    name: DataTypes.STRING,
    type: DataTypes.STRING,
    description: DataTypes.STRING,
    subject_id: DataTypes.INTEGER,
    class_id: DataTypes.INTEGER,
    added_by: DataTypes.INTEGER,
    preview_img: DataTypes.STRING,
    filename: DataTypes.STRING
  }, {
    sequelize,
    modelName: 'global_resources',
    tableName: 'global_resources'
  });
  return global_resources;
};