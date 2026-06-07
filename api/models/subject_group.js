'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class subject_group extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      this.hasMany(models.subject_group_map,{foreignKey:'group_id'})
    }
  }
  subject_group.init({
    name: DataTypes.STRING,
    school_id: DataTypes.INTEGER,
    order:DataTypes.INTEGER
  }, {
    sequelize,
    modelName: 'subject_group',
    tableName: 'subject_groups'

  });
  return subject_group;
};