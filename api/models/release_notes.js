'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class release_notes extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
    }
  }
  release_notes.init({
    version_number: DataTypes.STRING,
    release_date: DataTypes.DATE,
    summary: DataTypes.TEXT,
    details: DataTypes.TEXT,
    category: DataTypes.STRING
  }, {
    sequelize,
    modelName: 'release_notes',
    tableName: 'release_notes'

  });
  return release_notes;
};