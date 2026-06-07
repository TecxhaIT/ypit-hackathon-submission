'use strict';

  const {Model} = require('sequelize')
module.exports = (sequelize,DataTypes)=>{
  class Grade extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      Grade.belongsTo(models.GradeCollection, { foreignKey: 'collection_id', as: 'collection' });
    }
  }
  Grade.init({
    school_id: DataTypes.INTEGER,
    collection_id: DataTypes.INTEGER,
    name: DataTypes.STRING,
    class_type_id: DataTypes.INTEGER,
    mark_from: DataTypes.TINYINT,
    mark_to: DataTypes.TINYINT,
    remark: DataTypes.STRING,
    owner_id:DataTypes.INTEGER
  }, {
    sequelize,
    modelName: 'Grade',
    tableName: "Grades"

  });
  return Grade;
  }